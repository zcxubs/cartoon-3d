// Karakter 2D: warna asli (tanpa pencahayaan), tetap menjatuhkan bayangan lewat Fallback cutout.
Shader "Cartoon/Karakter" {
  Properties { _MainTex ("Gambar", 2D) = "white" {} _Color ("Warna", Color) = (1,1,1,1) _Cutoff ("Cutoff", Range(0,1)) = 0.5 }
  SubShader {
    Tags { "Queue" = "AlphaTest" "RenderType" = "TransparentCutout" }
    Cull Off
    Pass {
      CGPROGRAM
      #pragma vertex vert
      #pragma fragment frag
      #include "UnityCG.cginc"
      sampler2D _MainTex; fixed4 _Color; fixed _Cutoff;
      struct v2f { float4 pos : SV_POSITION; float2 uv : TEXCOORD0; };
      v2f vert (appdata_base v) { v2f o; o.pos = UnityObjectToClipPos(v.vertex); o.uv = v.texcoord.xy; return o; }
      fixed4 frag (v2f i) : SV_Target {
        fixed4 c = tex2D(_MainTex, i.uv) * _Color; clip(c.a - _Cutoff);
        // gradasi halus biar menyatu dengan dunia 3D
        c.rgb *= lerp(0.86, 1.04, saturate(i.uv.y * 0.7 + (1 - i.uv.x) * 0.5));
        return c;
      }
      ENDCG
    }
  }
  Fallback "Legacy Shaders/Transparent/Cutout/VertexLit"
}
