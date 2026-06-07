# Sponty App — Design Brainstorm

## Selected Design: Soft Lavender Dream

**Design Movement**: New Soft UI — iOS Native Aesthetics × Gen Z Emotional Design

**Core Principles**:
1. Warmth-first: every surface should feel inviting, not clinical
2. Depth through softness: shadows, glows, and blurs create hierarchy without harshness
3. Emotional micro-moments: sparkles, gentle bounces, and subtle glows reward interaction
4. Human-scale typography: large, confident headings balanced with airy body text

**Color Philosophy**:
- Background: Cream white `#FAF7F5` — warm, not sterile
- Primary: Deep purple `#3D2B8E` — confident, premium, Gen Z
- Secondary: Lavender `#C4B5FD` — soft, dreamy, approachable
- Accent: Soft violet `#7C3AED` — action-oriented, vibrant
- Cards: White with lavender tint `rgba(255,255,255,0.85)` — glassy, elevated
- Text: Deep navy-purple `#1E1245` — readable, warm
- Muted text: `#9B8EC4` — secondary info, non-intrusive

**Layout Paradigm**:
- iPhone 390×844 centered container with device chrome simulation
- Scrollable content within fixed header + bottom nav shell
- Bottom sheets for overlays (Ask Lumi, Lumi Whisper)
- Asymmetric card layouts for activity feeds

**Signature Elements**:
1. ✦ Sparkle glyphs scattered at low opacity in hero areas
2. Soft radial glow behind key headings (Shake title, Lumi hero)
3. Pill-shaped chips with lavender tint and subtle border

**Interaction Philosophy**:
- Scale(0.97) on button press for physical feedback
- Bottom sheets slide up with spring easing
- Tab switches with gentle fade + translate

**Animation**:
- Entrance: opacity 0→1 + translateY(8px→0), 200ms ease-out
- Bottom sheet: translateY(100%→0), 320ms cubic-bezier(0.23,1,0.32,1)
- Button press: scale 1→0.97, 160ms ease-out
- Sparkle pulse: scale 1→1.2→1, 2s infinite, staggered

**Typography System**:
- Display: Playfair Display — for "Shake", "Lumi", screen titles
- UI: DM Sans — for all body text, chips, labels, navigation
- Hierarchy: 32px display / 22px title / 16px body / 13px caption

---

<response>
<text>Soft Lavender Dream — described above</text>
<probability>0.08</probability>
</response>

<response>
<text>Dark Cosmic Rave — deep space black with neon violet accents, holographic gradients, sharp editorial typography (Neue Haas Grotesk), grid-breaking asymmetric layouts, particle effects</text>
<probability>0.05</probability>
</response>

<response>
<text>Warm Terracotta Social — earthy cream with terracotta and sage accents, handwritten display font (Caveat), organic blob shapes, warm photography filters, no hard edges</text>
<probability>0.04</probability>
</response>
