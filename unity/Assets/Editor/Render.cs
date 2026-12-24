// Metode Unity: tes adegan gang kontrakan siang hari + Raka (karakter 2D). Semua dibuat dari kode.
// Dipanggil GameCI: buildMethod Render.Stills (gambar diam 720x1280 ke unity/Hasil).
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.Rendering;

public static class Render
{
    static readonly Dictionary<string, Material> mats = new Dictionary<string, Material>();

    // koordinat sama dengan versi three.js: x kanan, y atas, z ke arah kamera
    static Vector3 P(float x, float y, float z) { return new Vector3(x, y, -z); }
    static Color Hex(string h) { Color c; ColorUtility.TryParseHtmlString(h, out c); return c; }
    static float R(float a, float b) { return Random.Range(a, b); }

    static Material M(string hex, float gloss = 0.12f)
    {
        string k = hex + gloss;
        Material m;
        if (mats.TryGetValue(k, out m)) return m;
        m = new Material(Shader.Find("Standard"));
        m.color = Hex(hex); m.SetFloat("_Glossiness", gloss); m.SetFloat("_Metallic", 0f);
        mats[k] = m; return m;
    }

    static GameObject Prim(PrimitiveType t, Material m, Vector3 pos, Vector3 scale, Vector3 euler)
    {
        var o = GameObject.CreatePrimitive(t);
        o.transform.position = pos; o.transform.localScale = scale; o.transform.eulerAngles = euler;
        o.GetComponent<Renderer>().sharedMaterial = m;
        return o;
    }
    static GameObject MeshObj(Mesh mesh, Material m, Vector3 pos, Vector3 euler, Vector3 scale)
    {
        var o = new GameObject("m");
        o.AddComponent<MeshFilter>().sharedMesh = mesh;
        o.AddComponent<MeshRenderer>().sharedMaterial = m;
        o.transform.position = pos; o.transform.eulerAngles = euler; o.transform.localScale = scale;
        return o;
    }
    static void Box(float w, float h, float d, string col, float x, float y, float z, float rz = 0, float gloss = 0.12f)
    {
        MeshObj(Rounded(w, h, d, Mathf.Min(0.025f, Mathf.Min(w, Mathf.Min(h, d)) * 0.3f)), M(col, gloss), P(x, y, z), new Vector3(0, 0, rz), Vector3.one);
    }
    static void Cyl(float r, float h, string col, float x, float y, float z, Vector3 euler = default(Vector3))
    {
        Prim(PrimitiveType.Cylinder, M(col), P(x, y, z), new Vector3(r * 2, h / 2, r * 2), euler);
    }
    static void Ball(float r, string col, float x, float y, float z, float sx = 1, float sy = 1, float sz = 1)
    {
        Prim(PrimitiveType.Sphere, M(col), P(x, y, z), new Vector3(r * 2 * sx, r * 2 * sy, r * 2 * sz), Vector3.zero);
    }

    // kotak bersudut tumpul
    static readonly Dictionary<string, Mesh> rounded = new Dictionary<string, Mesh>();
    static Mesh Rounded(float w, float h, float d, float r)
    {
        string key = w + "," + h + "," + d + "," + r;
        Mesh mesh;
        if (rounded.TryGetValue(key, out mesh)) return mesh;
        var v = new List<Vector3>(); var n = new List<Vector3>(); var tris = new List<int>();
        var half = new Vector3(w, h, d) / 2; var inner = half - Vector3.one * r;
        for (int axis = 0; axis < 3; axis++)
            for (int sign = -1; sign <= 1; sign += 2)
            {
                int u = (axis + 1) % 3, q = (axis + 2) % 3, start = v.Count;
                float[] cu = { -half[u], -inner[u] - r * 0.3f, -inner[u], inner[u], inner[u] + r * 0.3f, half[u] };
                float[] cv = { -half[q], -inner[q] - r * 0.3f, -inner[q], inner[q], inner[q] + r * 0.3f, half[q] };
                for (int i = 0; i < 6; i++)
                    for (int j = 0; j < 6; j++)
                    {
                        Vector3 p = Vector3.zero; p[axis] = sign * half[axis]; p[u] = cu[i]; p[q] = cv[j];
                        var c = new Vector3(Mathf.Clamp(p.x, -inner.x, inner.x), Mathf.Clamp(p.y, -inner.y, inner.y), Mathf.Clamp(p.z, -inner.z, inner.z));
                        var nn = (p - c).normalized;
                        v.Add(c + nn * r); n.Add(nn);
                    }
                for (int i = 0; i < 5; i++)
                    for (int j = 0; j < 5; j++)
                    {
                        int a = start + i * 6 + j, b = a + 6;
                        if (sign > 0) tris.AddRange(new[] { a, b, b + 1, a, b + 1, a + 1 });
                        else tris.AddRange(new[] { a, b + 1, b, a, a + 1, b + 1 });
                    }
            }
        mesh = new Mesh(); mesh.SetVertices(v); mesh.SetNormals(n); mesh.SetTriangles(tris, 0); mesh.RecalculateBounds();
        rounded[key] = mesh; return mesh;
    }

    // genteng lengkung dan daun (dua sisi)
    static Mesh Strip(int n, System.Func<float, Vector3[]> row)
    {
        var v = new List<Vector3>(); var t = new List<int>();
        int cols = row(0).Length;
        for (int i = 0; i <= n; i++) v.AddRange(row(i / (float)n));
        int count = v.Count; v.AddRange(v.ToArray());
        for (int i = 0; i < n; i++)
            for (int j = 0; j < cols - 1; j++)
            {
                int a = i * cols + j, b = a + cols;
                t.AddRange(new[] { a, b, b + 1, a, b + 1, a + 1 });
                t.AddRange(new[] { count + a, count + b + 1, count + b, count + a, count + a + 1, count + b + 1 });
            }
        var m = new Mesh(); m.SetVertices(v); m.SetTriangles(t, 0); m.RecalculateNormals(); m.RecalculateBounds(); return m;
    }
    static Mesh tileMesh, leafMesh;
    static void Roof(float cx, float y0, float z0, float width, float length, float pitch)
    {
        string[] cols = { "#e0603a", "#d4532f", "#ea7248", "#c94a2a" };
        int nx = Mathf.RoundToInt(width / 0.17f), nz = Mathf.RoundToInt(length / 0.27f);
        float c = Mathf.Cos(pitch * Mathf.Deg2Rad), s = Mathf.Sin(pitch * Mathf.Deg2Rad);
        for (int j = 0; j < nz; j++)
            for (int i = 0; i < nx; i++)
            {
                float d = j * 0.27f + 0.14f;
                MeshObj(tileMesh, M(cols[Random.Range(0, 4)], 0.25f), P(cx - width / 2 + 0.085f + i * 0.17f, y0 + d * s, z0 - d * c), new Vector3(-pitch, 0, 0), Vector3.one);
            }
        MeshObj(Rounded(width, 0.05f, length, 0.01f), M("#8a4a2c"), P(cx, y0 + length / 2 * s - 0.04f, z0 - length / 2 * c), new Vector3(-pitch, 0, 0), Vector3.one);
    }
    static void Leaf(float x, float y, float z, float len, float yaw, float tilt, string col)
    {
        MeshObj(leafMesh, M(col, 0.3f), P(x, y, z), new Vector3(-tilt, yaw, 0), Vector3.one * len);
    }
    static void Plant(float x, float y, float z, float s, int n)
    {
        string[] g = { "#4caf3f", "#69c444", "#3a9436" };
        for (int i = 0; i < n; i++) Leaf(x, y + i * 0.01f * s, z, R(0.22f, 0.36f) * s, i * 137.5f, R(15, 70), g[i % 3]);
    }
    static void Pot(float x, float z, float s)
    {
        Cyl(0.13f * s, 0.26f * s, "#d0673a", x, 0.13f * s, z); Cyl(0.155f * s, 0.05f * s, "#c05a30", x, 0.27f * s, z);
        Plant(x, 0.27f * s, z, s, 26);
    }
    static void Tree(float x, float z, float s)
    {
        Cyl(0.14f * s, 2.4f * s, "#7a5030", x, 1.2f * s, z);
        string[] g = { "#3f9a38", "#52b03e", "#348430" };
        for (int k = 0; k < 9; k++)
        {
            float cx = x + R(-0.9f, 0.9f) * s, cy = (2.5f + R(-0.4f, 0.9f)) * s, cz = z + R(-0.5f, 0.5f) * s, r = R(0.45f, 0.7f) * s;
            Ball(r * 0.75f, g[k % 3], cx, cy, cz);
            for (int i = 0; i < 40; i++)
            {
                var p = Random.onUnitSphere * r;
                Leaf(cx + p.x, cy + p.y, cz + p.z, R(0.16f, 0.26f) * s, R(0, 360), R(-50, 50), g[(k + i) % 3]);
            }
        }
    }
    static void Line(Vector3 a, Vector3 b, float r, string col)
    {
        var d = b - a;
        var o = Prim(PrimitiveType.Cylinder, M(col), (a + b) / 2, new Vector3(r * 2, d.magnitude / 2, r * 2), Vector3.zero);
        o.transform.up = d.normalized;
    }
    static void Sign(string text, float x, float y, float z, float size, string col)
    {
        var font = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
        var o = new GameObject("t");
        var t = o.AddComponent<TextMesh>();
        t.font = font; t.fontSize = 120; t.characterSize = size; t.anchor = TextAnchor.MiddleCenter; t.alignment = TextAlignment.Center;
        t.fontStyle = FontStyle.Bold; t.color = Hex(col); t.text = text;
        font.RequestCharactersInTexture(text, 120, FontStyle.Bold);
        o.GetComponent<MeshRenderer>().sharedMaterial = font.material;
        o.transform.position = P(x, y, z);
    }

    static void World()
    {
        // tanah: semen gang, paving, ubin teras merah
        Box(60, 0.2f, 60, "#8fa860", 0, -0.13f, 0);
        Box(9, 0.1f, 5.2f, "#b9ada0", 0, -0.05f, 1.6f);
        string[] pav = { "#c7b9a8", "#bfae9c", "#cfc3b4" };
        for (int i = 0; i < 24; i++)
            for (int j = 0; j < 14; j++)
                Box(0.345f, 0.03f, 0.245f, pav[Random.Range(0, 3)], -4.1f + i * 0.355f + (j % 2) * 0.17f, 0.0f, -0.55f + j * 0.255f);
        for (int i = 0; i < 28; i++)
            for (int j = 0; j < 5; j++)
                Box(0.29f, 0.14f, 0.23f, (i + j) % 2 == 0 ? "#c8563c" : "#b94a34", -4.05f + i * 0.3f, 0.08f, -2.0f + j * 0.24f, 0, 0.45f);
        Box(9, 0.1f, 0.14f, "#8d8478", 0, 0.01f, -0.78f);

        // deretan kontrakan
        string[] walls = { "#f6e3a8", "#a9dccb", "#f7c6b0" };
        for (int k = -1; k <= 1; k++)
        {
            float x = k * 2.8f;
            Box(2.78f, 2.7f, 0.2f, walls[k + 1], x, 1.35f, -2.35f);
            Box(2.8f, 0.55f, 0.04f, "#2f8f86", x, 0.42f, -2.23f);
            // pintu
            Box(0.86f, 1.86f, 0.05f, "#f4f0e4", x - 0.55f, 1.08f, -2.23f);
            Box(0.74f, 1.78f, 0.07f, "#2d78d0", x - 0.55f, 1.04f, -2.2f, 0, 0.3f);
            Box(0.54f, 0.62f, 0.03f, "#2567b8", x - 0.55f, 1.42f, -2.16f); Box(0.54f, 0.62f, 0.03f, "#2567b8", x - 0.55f, 0.62f, -2.16f);
            Ball(0.035f, "#f2c14e", x - 0.27f, 1.05f, -2.13f);
            // jendela + teralis
            Box(0.98f, 0.9f, 0.05f, "#f4f0e4", x + 0.55f, 1.45f, -2.23f);
            Box(0.86f, 0.78f, 0.06f, "#4d88b0", x + 0.55f, 1.45f, -2.22f, 0, 0.85f);
            for (int i = -3; i <= 3; i++) Box(0.022f, 0.8f, 0.025f, "#3b3f44", x + 0.55f + i * 0.125f, 1.45f, -2.16f);
            Box(0.9f, 0.025f, 0.025f, "#3b3f44", x + 0.55f, 1.45f, -2.15f);
            Box(1.06f, 0.07f, 0.16f, "#f4f0e4", x + 0.55f, 1.0f, -2.2f);
            // tiang, lampu, meteran listrik, nomor
            Box(0.11f, 2.45f, 0.11f, "#f4f0e4", x - 1.38f, 1.37f, -0.95f);
            Ball(0.075f, "#fff2b8", x + 0.02f, 2.22f, -2.14f);
            Box(0.2f, 0.28f, 0.09f, "#dfe3e6", x + 1.18f, 1.85f, -2.2f); Box(0.12f, 0.08f, 0.02f, "#33383d", x + 1.18f, 1.9f, -2.14f);
            Box(0.2f, 0.17f, 0.02f, "#ffffff", x - 0.55f, 2.13f, -2.21f);
            Sign((k + 2).ToString(), x - 0.55f, 2.13f, -2.19f, 0.011f, "#222222");
            // sandal di depan pintu
            string[] sc = { "#2f7fd8", "#e0483c", "#35a860" };
            for (int f = 0; f < 2; f++) Box(0.085f, 0.03f, 0.2f, sc[k + 1], x - 0.62f + f * 0.11f, 0.175f, -1.75f);
        }
        Box(8.7f, 0.16f, 0.14f, "#f4f0e4", 0, 2.64f, -0.92f);
        Roof(0, 2.72f, -0.82f, 8.9f, 2.0f, 24);

        // jemuran
        Line(P(1.6f, 1.75f, -1.25f), P(3.9f, 1.75f, -1.25f), 0.008f, "#444444");
        string[] cl = { "#e8463c", "#ffffff", "#f2b424", "#3a8fd8", "#8a5ac8" };
        for (int i = 0; i < 5; i++) { float x = 1.85f + i * 0.45f; Box(0.32f, 0.44f, 0.025f, cl[i], x, 1.5f, -1.25f, R(-4, 4)); Box(0.04f, 0.07f, 0.04f, "#35a860", x - 0.11f, 1.75f, -1.23f); Box(0.04f, 0.07f, 0.04f, "#35a860", x + 0.11f, 1.75f, -1.23f); }

        // tong biru, tempat sampah, krat, galon, ember, bangku
        Cyl(0.3f, 0.8f, "#2f6fc0", -2.55f, 0.4f, -0.45f); Cyl(0.315f, 0.06f, "#27599c", -2.55f, 0.25f, -0.45f); Cyl(0.315f, 0.06f, "#27599c", -2.55f, 0.62f, -0.45f); Cyl(0.27f, 0.05f, "#27599c", -2.55f, 0.82f, -0.45f);
        Cyl(0.2f, 0.5f, "#3f8f54", 2.7f, 0.25f, -0.3f); Cyl(0.23f, 0.07f, "#2f7040", 2.7f, 0.53f, -0.3f);
        for (int i = 0; i < 2; i++) { float y = 0.14f + i * 0.27f; Box(0.46f, 0.24f, 0.36f, i == 0 ? "#d8433a" : "#f0a22e", 2.15f, y, -0.62f, i * 4); for (int j = -1; j <= 1; j++) Box(0.09f, 0.11f, 0.02f, "#5a2018", 2.15f + j * 0.13f, y, -0.43f, i * 4); }
        Cyl(0.16f, 0.42f, "#8fd0f0", -1.75f, 0.36f, -1.55f); Cyl(0.06f, 0.1f, "#8fd0f0", -1.75f, 0.61f, -1.55f); Cyl(0.065f, 0.04f, "#2d78d0", -1.75f, 0.68f, -1.55f);
        Box(0.9f, 0.07f, 0.3f, "#a8683a", 1.15f, 0.55f, -1.75f); Box(0.07f, 0.38f, 0.26f, "#8a5230", 0.78f, 0.34f, -1.75f); Box(0.07f, 0.38f, 0.26f, "#8a5230", 1.52f, 0.34f, -1.75f);

        // pot dan tanaman
        float[,] pots = { { -3.3f, -0.95f, 1.2f }, { -1.55f, -0.98f, 0.9f }, { -0.95f, -1.75f, 0.8f }, { 1.75f, -0.98f, 1.0f }, { 3.4f, -0.9f, 1.3f }, { 0.35f, -1.8f, 0.7f } };
        for (int i = 0; i < pots.GetLength(0); i++) Pot(pots[i, 0], pots[i, 1], pots[i, 2]);
        for (int i = 0; i < 90; i++) { float side = i % 2 == 0 ? -1 : 1; Plant(side * R(2.0f, 4.3f), 0, R(0.5f, 3.4f), R(0.5f, 0.9f), 8); }

        // sumur bata
        for (int row = 0; row < 5; row++)
            for (int i = 0; i < 16; i++)
            {
                float a = (i + (row % 2) * 0.5f) / 16f * Mathf.PI * 2;
                var o = MeshObj(Rounded(0.17f, 0.11f, 0.09f, 0.02f), M(i % 3 == 0 ? "#b9533a" : "#c96244"), P(-3.35f + Mathf.Cos(a) * 0.42f, 0.07f + row * 0.115f, 0.35f + Mathf.Sin(a) * 0.42f), Vector3.zero, Vector3.one);
                o.transform.eulerAngles = new Vector3(0, a * Mathf.Rad2Deg + 90, 0);
            }
        Cyl(0.36f, 0.02f, "#1f4f66", -3.35f, 0.5f, 0.35f);

        // plang gang, umbul-umbul, kabel
        Cyl(0.035f, 2.6f, "#8d949a", 3.15f, 1.3f, 0.15f);
        Box(1.15f, 0.42f, 0.05f, "#1f8f52", 2.75f, 2.45f, 0.2f);
        Sign("GANG KENANGA\nRT 03 / RW 05", 2.75f, 2.45f, 0.24f, 0.0085f, "#ffffff");
        for (int s = -1; s <= 1; s += 2)
        {
            var a = P(s * 4.6f, 3.3f, 0.8f); var b = P(0, 2.75f, -0.9f);
            Vector3 prev = a;
            for (int i = 1; i <= 18; i++)
            {
                float u = i / 18f; var p = Vector3.Lerp(a, b, u) + Vector3.down * Mathf.Sin(u * Mathf.PI) * 0.3f;
                Line(prev, p, 0.005f, "#333333");
                var flag = Strip(4, t => new[] { new Vector3(-0.09f * (1 - t), -0.2f * t, 0), new Vector3(0.09f * (1 - t), -0.2f * t, 0) });
                MeshObj(flag, M(i % 2 == 0 ? "#e8463c" : "#ffffff"), p, Vector3.zero, Vector3.one);
                prev = p;
            }
        }
        Line(P(-9, 5.2f, -5), P(9, 4.7f, -5), 0.01f, "#2a2a2a"); Line(P(-9, 4.9f, -5.2f), P(9, 4.4f, -5.2f), 0.01f, "#2a2a2a");
        Cyl(0.11f, 6, "#9a9389", -4.9f, 3, -4.8f);

        // rumah dan pohon di belakang
        string[] hc = { "#f2d28c", "#bfdbe6", "#f0c2a6", "#d7e8b8" };
        for (int i = -3; i <= 3; i++) { float x = i * 3.6f + R(-0.5f, 0.5f); Box(3.1f, 3.2f, 2, hc[(i + 3) % 4], x, 1.6f, -8.2f); Roof(x, 3.2f, -6.9f, 3.4f, 1.9f, 30); }
        for (int i = -4; i <= 4; i++) Tree(i * 3.1f + R(-1, 1), R(-13, -10.5f), R(1.4f, 2.1f));
        Tree(-5.6f, -1.4f, 1.1f); Tree(5.9f, -1.8f, 1.2f);
    }

    static GameObject Character(string file, float x, float z)
    {
        var tex = new Texture2D(2, 2, TextureFormat.RGBA32, true);
        tex.LoadImage(File.ReadAllBytes(Path.Combine(Application.dataPath, "../Chars/" + file)));
        tex.wrapMode = TextureWrapMode.Clamp; tex.anisoLevel = 8;
        float PX = 1021, w = 900 / PX, h = 1730 / PX, pivot = (40 + 1730 - 1749 - 29) / PX;
        var mesh = new Mesh();
        mesh.vertices = new[] { new Vector3(-w / 2, -pivot, 0), new Vector3(w / 2, -pivot, 0), new Vector3(w / 2, h - pivot, 0), new Vector3(-w / 2, h - pivot, 0) };
        mesh.uv = new[] { new Vector2(0, 0), new Vector2(1, 0), new Vector2(1, 1), new Vector2(0, 1) };
        mesh.triangles = new[] { 0, 2, 1, 0, 3, 2 };
        mesh.RecalculateNormals(); mesh.RecalculateBounds();
        var mat = new Material(Shader.Find("Cartoon/Karakter")); mat.mainTexture = tex;
        var o = MeshObj(mesh, mat, P(x, 0.02f, z), Vector3.zero, Vector3.one);
        o.GetComponent<MeshRenderer>().shadowCastingMode = ShadowCastingMode.TwoSided;
        return o;
    }

    public static void Stills()
    {
        try
        {
            Random.InitState(7);
            PlayerSettings.colorSpace = ColorSpace.Linear;
            EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);
            QualitySettings.shadows = ShadowQuality.All; QualitySettings.shadowResolution = ShadowResolution.VeryHigh;
            QualitySettings.shadowDistance = 30; QualitySettings.shadowCascades = 4; QualitySettings.pixelLightCount = 4;
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = Hex("#9fc4f0"); RenderSettings.ambientEquatorColor = Hex("#b9a890"); RenderSettings.ambientGroundColor = Hex("#7a6450");

            tileMesh = Strip(1, t => { var r = new Vector3[9]; for (int i = 0; i < 9; i++) { float a = i / 8f * Mathf.PI; r[i] = new Vector3(-Mathf.Cos(a) * 0.082f, Mathf.Sin(a) * 0.055f + Mathf.Lerp(0.014f, -0.006f, t), Mathf.Lerp(-0.165f, 0.165f, t)); } return r; });
            leafMesh = Strip(8, u => { float w = Mathf.Pow(Mathf.Max(0, Mathf.Sin(u * Mathf.PI)), 0.7f) * 0.22f, y = -0.28f * u * u; return new[] { new Vector3(-w, y + w * 0.35f, u), new Vector3(0, y, u), new Vector3(w, y + w * 0.35f, u) }; });

            World();
            var raka = Character("raka.png", -0.35f, 0.35f);

            var sun = new GameObject("matahari").AddComponent<Light>();
            sun.type = LightType.Directional; sun.color = Hex("#fff0d0"); sun.intensity = 1.15f; sun.shadows = LightShadows.Soft; sun.shadowStrength = 0.72f; sun.shadowBias = 0.02f; sun.shadowNormalBias = 0.2f;
            sun.transform.rotation = Quaternion.LookRotation(-P(-0.5f, 0.8f, 0.65f).normalized);

            var cam = new GameObject("kamera").AddComponent<Camera>();
            cam.fieldOfView = 34; cam.clearFlags = CameraClearFlags.SolidColor; cam.backgroundColor = Hex("#6db8f0"); cam.nearClipPlane = 0.1f; cam.farClipPlane = 120; cam.allowMSAA = true;
            var cloud = new Material(Shader.Find("Unlit/Color")); cloud.color = Hex("#f6fbff");
            for (int i = 0; i < 9; i++)
            {
                float cx = -28 + i * 7 + R(-2, 2), cy = R(9, 17);
                for (int k = 0; k < 6; k++) Prim(PrimitiveType.Sphere, cloud, P(cx + k * 1.1f - 3, cy + R(-0.3f, 0.5f), -45), new Vector3(R(2, 3.4f), R(1.1f, 1.9f), 1), Vector3.zero).GetComponent<Renderer>().shadowCastingMode = ShadowCastingMode.Off;
            }

            var dir = Path.Combine(Application.dataPath, "../Hasil"); Directory.CreateDirectory(dir);
            // nama, target x y z, jarak, sudut, tinggi
            Shot(cam, raka, dir, "lebar", new Vector3(0, 1.5f, -0.9f), 9.6f, -0.2f, 1.2f);
            Shot(cam, raka, dir, "sedang", new Vector3(-0.2f, 1.0f, 0.2f), 4.6f, 0.16f, 0.35f);
            Shot(cam, raka, dir, "dekat", new Vector3(-0.35f, 1.22f, 0.3f), 2.45f, -0.14f, 0.08f);
            EditorApplication.Exit(0);
        }
        catch (System.Exception e) { Debug.LogError(e.ToString()); EditorApplication.Exit(1); }
    }

    static void Shot(Camera cam, GameObject raka, string dir, string name, Vector3 q, float d, float a, float h)
    {
        var sw = System.Diagnostics.Stopwatch.StartNew();
        cam.transform.position = P(q.x + Mathf.Sin(a) * d, q.y + h, q.z + Mathf.Cos(a) * d);
        cam.transform.LookAt(P(q.x, q.y, q.z));
        var to = cam.transform.position - raka.transform.position;
        raka.transform.rotation = Quaternion.LookRotation(new Vector3(-to.x, 0, -to.z));
        var rt = new RenderTexture(720, 1280, 24, RenderTextureFormat.ARGB32, RenderTextureReadWrite.sRGB); rt.antiAliasing = 8;
        cam.targetTexture = rt; cam.Render();
        RenderTexture.active = rt;
        var img = new Texture2D(720, 1280, TextureFormat.RGB24, false); img.ReadPixels(new Rect(0, 0, 720, 1280), 0, 0); img.Apply();
        File.WriteAllBytes(Path.Combine(dir, name + ".jpg"), img.EncodeToJPG(93));
        RenderTexture.active = null; cam.targetTexture = null;
        File.AppendAllText(Path.Combine(dir, "waktu.txt"), "WAKTU " + name + ": " + sw.Elapsed.TotalSeconds.ToString("0.00") + " detik, GPU " + SystemInfo.graphicsDeviceName + "\n");
    }
}
