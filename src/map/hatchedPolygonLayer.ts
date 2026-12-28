import type { Accessor, Color, DefaultProps } from '@deck.gl/core';
import { SolidPolygonLayer, type SolidPolygonLayerProps } from '@deck.gl/layers';
import { getStripeColor, HATCH_SPACING, HATCH_STRIPE_WIDTH, type CountryFill } from '../theme/fill';
import { LIGHT_COLOR, LIGHT_STRENGTH, SHADOW_STRENGTH } from '../theme/reliefShade';
import { parseColor, type Rgba } from './color';
import type { Point } from './polygonGeometry';
import type { ReliefImage } from './relief';

export interface HatchProps {
  hatchOffset: Point;
}

export interface BlendProps<DataT> {
  getNextFillColor: Accessor<DataT, Color>;
  getNextLineColor: Accessor<DataT, Color>;
  nextShare: number;
}

export interface ReliefProps {
  relief: ReliefImage;
  reliefPresence: number;
  reliefShare: number;
  worldSize: Point;
}

type HatchUniforms = Record<'offset', Point> &
  Record<'spacing' | 'stripeWidth' | 'nextShare', number>;

type ReliefUniforms = Record<'worldSize', Point> &
  Record<'strength', number> &
  Record<'reliefMap', unknown>;

type DrawOptions = Parameters<SolidPolygonLayer['draw']>[0];

const PERIOD = HATCH_SPACING * Math.SQRT2;
const RISING = 1;
const FALLING = 0;
const BLACK: Rgba = [0, 0, 0, 255];
const BLENDED_COLOR = { size: 4, type: 'unorm8', stepMode: 'dynamic' } as const;

const uniformBlock = `\
layout(std140) uniform hatchUniforms {
  vec2 offset;
  float spacing;
  float stripeWidth;
  float nextShare;
} hatch;

vec3 hatch_paint(vec3 fill, vec4 stripe) {
  vec2 pixel = gl_FragCoord.xy - hatch.offset;
  float across = (stripe.a > 0.5 ? pixel.x - pixel.y : pixel.x + pixel.y) * ${Math.SQRT1_2};
  float fromStripe = abs(fract(across / hatch.spacing) - 0.5) * hatch.spacing;
  float coverage = clamp(hatch.stripeWidth * 0.5 - fromStripe + 0.5, 0.0, 1.0);
  return mix(fill, stripe.rgb, coverage);
}
`;

const hatchModule = {
  name: 'hatch',
  fs: uniformBlock,
  uniformTypes: { offset: 'vec2<f32>', spacing: 'f32', stripeWidth: 'f32', nextShare: 'f32' },
} as const;

const reliefUniformBlock = `\
layout(std140) uniform reliefUniforms {
  vec2 worldSize;
  float strength;
} relief;
uniform sampler2D reliefMap;
`;

const reliefModule = {
  name: 'relief',
  fs: reliefUniformBlock,
  uniformTypes: { worldSize: 'vec2<f32>', strength: 'f32' },
} as const;

const [LIGHT_RED, LIGHT_GREEN, LIGHT_BLUE] = parseColor(LIGHT_COLOR).map((channel) =>
  (channel / 255).toFixed(4),
);

const inject = {
  'vs:#decl': `\
in vec4 nextFillColors;
in vec4 nextLineColors;
out vec4 stripe;
out vec4 nextFill;
out vec4 nextStripe;
out vec2 worldPoint;
`,
  'vs:#main-end': `\
  stripe = lineColors;
  nextFill = nextFillColors;
  nextStripe = nextLineColors;
  worldPoint = geometry.worldPosition.xy;
`,
  'fs:#decl': `\
in vec4 stripe;
in vec4 nextFill;
in vec4 nextStripe;
in vec2 worldPoint;
`,
  'fs:DECKGL_FILTER_COLOR': `\
  vec3 painted = hatch_paint(color.rgb, stripe);
  color.rgb = mix(painted, hatch_paint(nextFill.rgb, nextStripe), hatch.nextShare);
  float rise = (texture(reliefMap, worldPoint / relief.worldSize).r * 255.0 - 128.0) / 127.0;
  rise *= relief.strength;
  vec3 light = vec3(${LIGHT_RED}, ${LIGHT_GREEN}, ${LIGHT_BLUE});
  color.rgb = mix(color.rgb, light, ${LIGHT_STRENGTH.toFixed(3)} * max(rise, 0.0));
  color.rgb *= 1.0 - ${SHADOW_STRENGTH.toFixed(3)} * max(-rise, 0.0);
`,
};

export function toStripeAttribute(fill: CountryFill): Rgba {
  return parseColor(getStripeColor(fill), fill.pattern === 'no-data' ? FALLING : RISING);
}

const defaultProps: DefaultProps<SolidPolygonLayerProps & BlendProps<unknown> & ReliefProps> = {
  getNextFillColor: { type: 'accessor', value: BLACK },
  getNextLineColor: { type: 'accessor', value: BLACK },
  nextShare: { type: 'number', value: 0 },
  relief: { type: 'image', value: null, async: true },
  reliefPresence: { type: 'number', value: 0 },
};

export class HatchedPolygonLayer<DataT = unknown> extends SolidPolygonLayer<
  DataT,
  HatchProps & BlendProps<DataT> & ReliefProps
> {
  static layerName = 'HatchedPolygonLayer';
  static defaultProps = defaultProps;

  getShaders(type: string) {
    const shaders = super.getShaders(type);
    return { ...shaders, modules: [...shaders.modules, hatchModule, reliefModule], inject };
  }

  initializeState() {
    super.initializeState();
    this.getAttributeManager()?.add({
      nextFillColors: { ...BLENDED_COLOR, accessor: 'getNextFillColor' },
      nextLineColors: { ...BLENDED_COLOR, accessor: 'getNextLineColor' },
    });
  }

  draw(options: DrawOptions) {
    const pixelRatio = window.devicePixelRatio;
    const [right, down] = this.props.hatchOffset;
    const hatch: HatchUniforms = {
      offset: [(right % PERIOD) * pixelRatio, (-down % PERIOD) * pixelRatio],
      spacing: HATCH_SPACING * pixelRatio,
      stripeWidth: HATCH_STRIPE_WIDTH * pixelRatio,
      nextShare: this.props.nextShare,
    };
    const { relief, reliefPresence, reliefShare, worldSize } = this.props;
    const shading: ReliefUniforms = {
      reliefMap: relief,
      worldSize,
      strength: reliefPresence * reliefShare,
    };
    this.state.topModel?.shaderInputs.setProps({ hatch, relief: shading });
    super.draw(options);
  }
}
