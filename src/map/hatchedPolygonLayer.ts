import { SolidPolygonLayer } from '@deck.gl/layers';
import { getStripeColor, HATCH_SPACING, HATCH_STRIPE_WIDTH, type CountryFill } from '../theme/fill';
import { parseColor, type Rgba } from './color';
import type { Point } from './polygonGeometry';

export interface HatchProps {
  hatchOffset: Point;
}

type HatchUniforms = Record<'offset', Point> & Record<'spacing' | 'stripeWidth', number>;

type DrawOptions = Parameters<SolidPolygonLayer['draw']>[0];

const PERIOD = HATCH_SPACING * Math.SQRT2;
const RISING = 1;
const FALLING = 0;

const uniformBlock = `\
layout(std140) uniform hatchUniforms {
  vec2 offset;
  float spacing;
  float stripeWidth;
} hatch;
`;

const hatchModule = {
  name: 'hatch',
  fs: uniformBlock,
  uniformTypes: { offset: 'vec2<f32>', spacing: 'f32', stripeWidth: 'f32' },
} as const;

const inject = {
  'vs:#decl': 'out vec4 stripe;\n',
  'vs:#main-end': 'stripe = lineColors;\n',
  'fs:#decl': 'in vec4 stripe;\n',
  'fs:DECKGL_FILTER_COLOR': `\
  vec2 pixel = gl_FragCoord.xy - hatch.offset;
  float across = (stripe.a > 0.5 ? pixel.x - pixel.y : pixel.x + pixel.y) * ${Math.SQRT1_2};
  float fromStripe = abs(fract(across / hatch.spacing) - 0.5) * hatch.spacing;
  float coverage = clamp(hatch.stripeWidth * 0.5 - fromStripe + 0.5, 0.0, 1.0);
  color.rgb = mix(color.rgb, stripe.rgb, coverage);
`,
};

export function toStripeAttribute(fill: CountryFill): Rgba {
  return parseColor(getStripeColor(fill), fill.pattern === 'no-data' ? FALLING : RISING);
}

export class HatchedPolygonLayer<DataT = unknown> extends SolidPolygonLayer<DataT, HatchProps> {
  static layerName = 'HatchedPolygonLayer';

  getShaders(type: string) {
    const shaders = super.getShaders(type);
    return { ...shaders, modules: [...shaders.modules, hatchModule], inject };
  }

  draw(options: DrawOptions) {
    const pixelRatio = window.devicePixelRatio;
    const [right, down] = this.props.hatchOffset;
    const hatch: HatchUniforms = {
      offset: [(right % PERIOD) * pixelRatio, (-down % PERIOD) * pixelRatio],
      spacing: HATCH_SPACING * pixelRatio,
      stripeWidth: HATCH_STRIPE_WIDTH * pixelRatio,
    };
    this.state.topModel?.shaderInputs.setProps({ hatch });
    super.draw(options);
  }
}
