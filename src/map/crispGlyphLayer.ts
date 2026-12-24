import { _MultiIconLayer as MultiIconLayer } from '@deck.gl/layers';

export const SDF_RADIUS = 24;

const fragmentShader = `\
#version 300 es
#define SHADER_NAME crisp-glyph-fragment-shader

precision highp float;

uniform sampler2D iconsTexture;

const float SDF_RADIUS = ${SDF_RADIUS.toFixed(1)};
in vec4 vColor;
in vec2 vTextureCoords;
in vec2 uv;

out vec4 fragColor;

const int TAPS = 4;

void main(void) {
  geometry.uv = uv;
  vec2 across = dFdx(vTextureCoords);
  vec2 down = dFdy(vTextureCoords);
  vec2 texels = vec2(textureSize(iconsTexture, 0));
  float tapTexels = length(across * texels) / float(TAPS);
  float ramp = max(tapTexels / SDF_RADIUS, 1e-4);

  float coverage = 0.0;
  for (int i = 0; i < TAPS * TAPS; i++) {
    vec2 tap = (vec2(i % TAPS, i / TAPS) + 0.5) / float(TAPS) - 0.5;
    float field = textureLod(iconsTexture, vTextureCoords + tap.x * across + tap.y * down, 0.0).a;
    coverage += clamp((field - sdf.buffer) / ramp + 0.5, 0.0, 1.0);
  }
  coverage /= float(TAPS * TAPS);

  fragColor = vec4(vColor.rgb, vColor.a * coverage * layer.opacity);
  DECKGL_FILTER_COLOR(fragColor, geometry);
}
`;

export class CrispGlyphLayer extends MultiIconLayer<unknown> {
  static layerName = 'CrispGlyphLayer';

  getShaders() {
    return { ...super.getShaders(), fs: fragmentShader };
  }
}
