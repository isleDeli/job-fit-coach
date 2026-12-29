# Persona asset prompts

Prompts for regenerating the personas from the Noctara, Haldoren, Miravel and Valmonte briefs as Black people, for use in ChatGPT, Higgsfield, or any tool that edits a reference image.

| Persona | Source brief | Who | Shown for | Status |
|---|---|---|---|---|
| A | Noctara (charcoal) | Black woman, early 30s, long loose curls | women, data roles | Plate and cutout done |
| B | Haldoren (green) | Young Black man, mid 20s, low fade | men, every other role | Plate and cutout done |
| C | Miravel (marigold) | Black woman, mid 30s, long locs | women, every other role (e.g. Senior Software Engineer) | Plate and cutout done |
| D | Valmonte (burgundy) | Black man, late 30s, long braids | men, data roles (e.g. Senior Data Architect) | Plate and cutout done |

## Which files change

Each persona has five files. Only three show the person:

| File | Shows the person? | Action |
|---|---|---|
| `plate` (hero photo) | Yes | **Regenerate** as an edit of the original |
| `cut` (cutout) | Yes | **Remake** from the new plate with background removal |
| `trans` (dive clip) | Yes, in its first second | **Regenerate** from the new plate to the existing case plate |
| `casePlate` (laptop, square to camera) | No | Keep as is |
| `badge` (lanyard PNG) | No | Keep as is |

## Rules that keep the brief's measurements valid

The brief positions everything in a 1440×810 frame using the original photo's layout: the laptop screen rectangle, the wordmark behind the head, the badge crop of the face. If the new photo moves the person or the laptop, those numbers break. So:

1. **Edit, don't generate from scratch.** Use the original `plate` as the input image in an image-edit (or reference) mode, and change only the person. Keep the camera, framing, pose, hands, phone, laptop, chair, desk and lighting identical.
2. **Same size:** 3:2, 2048×1360, PNG.
3. **Make the cutout from the new plate** with background removal, at the same 2048×1360 size, so it is pixel-aligned. Don't generate the cutout separately.
4. **For the dive clip, use start and end frames:** the start frame is the new plate cropped to 16:9 (2048×1152, starting 104 px from the top), and the end frame is the existing case plate cropped to 16:9 (2048×1152, starting 150 px from the top). This guarantees the clip's last frame matches the case plate, so the swap at the end of the dive stays invisible.
5. After generating, check the head still overlaps the middle letters of the wordmark and the laptop sits in the same place. If the head moved, update the badge photo's `background-position` in the brief.

## Persona A: the Noctara studio (charcoal)

**Input image:** the Noctara `plate` (`hf_20261204_135249_bb916d42-…png`).

**Hero plate edit prompt**

> Edit this photo: replace the woman with a Black woman in her early thirties with dark brown skin and long natural dark hair in loose curls. Keep everything else identical: the same pose and position, standing in the same spot, holding the black corded telephone handset to her ear with her right hand and the open silver laptop in her left hand at the same height and angle. Same outfit: high-neck black lace blouse with a cameo brooch and black velvet wide-leg trousers. Same charcoal studio fading to pale smoke grey at the floor, same office chair, same dark wood desk with the dress form, brass lamp, pin cushion and fabric swatches at bottom left. Same soft studio lighting, same camera angle and framing, photorealistic, no text, no logos.

**Dive clip prompt** (start frame = new plate 16:9, end frame = Noctara case plate 16:9, 5 s, 16:9, no audio)

> Smooth cinematic camera push-in toward the open silver laptop in the woman's left hand. The laptop turns square to camera and fills the frame while the woman, desk and chair pass out of frame. Continuous single shot, no cuts, steady motion that slows into the final frame.

## Persona B: the Haldoren studio (green)

**Input image:** the Haldoren `plate` (`hf_20261111_001031_a09dc558-…png`).

**Hero plate edit prompt**

> Edit this photo: replace the man with a young Black man in his mid twenties with deep brown skin and short natural hair in a low fade. Keep everything else identical: the same pose and position, holding the retro brick phone to his ear with his right hand and the open silver laptop in his left hand at the same height and angle. Same outfit: black leather jacket, white shirt and dark-red tie. Same deep-green studio, same black office chair, same white desk with mug and folders at bottom left. Same lighting, same camera angle and framing, photorealistic, no text, no logos.

**Dive clip prompt** (start frame = new plate 16:9, end frame = Haldoren case plate 16:9, 5 s, 16:9, no audio)

> Smooth cinematic camera push-in. The open silver laptop floats out of the man's left hand, rotates and lands straight-on, filling the frame while the man, desk and chair pass out of frame. Continuous single shot, no cuts, steady motion that slows into the final frame.

## Persona C: the Miravel studio (marigold) · Senior Software Engineer

**Input image:** the Miravel `plate` (`hf_20261204_135243_cd03957d-f6b3-4e3a-906d-3a49b28d0def.png`).

**What is tailored:** the person, the object in her right hand, and the desk props. The original is a photographer holding a compact camera, with photo prints and a mini tripod on the desk. For an engineer she holds a phone to her ear, as personas A and B do, and the desk carries engineer props. The suit, studio, chair, laptop and pose stay, so the brief's marigold colour tokens and measurements still apply.

**Hero plate edit prompt**

> Edit this photo: replace the woman with a Black woman in her mid thirties with deep brown skin and long shoulder-length locs, some swept back from her face, with a calm, confident half-smile. Replace the compact silver camera in her right hand with a slim black smartphone held to her ear, with her right hand and arm in the same raised position beside her face. Keep everything else identical: the same pose and position, standing in the same spot, holding the open silver laptop in her left hand at the same height and angle. Same outfit: oversized butter-yellow suit over a white tee. Same marigold studio fading to pale butter at the floor, same cream leather office chair and same white desk at bottom left. On the desk, replace the photo prints and mini tripod with a compact mechanical keyboard, a closed notebook with a pen, and a few yellow sticky notes, in the same area of the desk. Same soft studio lighting, same camera angle and framing, photorealistic, no text, no logos.

**Dive clip prompt** (start frame = new plate 16:9, end frame = Miravel case plate 16:9, 5 s, 16:9, no audio)

> Smooth cinematic camera push-in toward the open silver laptop in the woman's left hand. The laptop turns square to camera and fills the frame while the woman, desk and chair pass out of frame. Continuous single shot, no cuts, steady motion that slows into the final frame.

**Files that stay:** the Miravel `casePlate` (`hf_20261204_135246_90c6804e-…png`) and the shared `badge`. The Miravel badge crop is `background-position:-216px -23px`; check it against the new head.

## Persona D: the Valmonte studio (burgundy) · Senior Data Architect

**Input image:** the Valmonte `plate` (`hf_20261204_135238_bb58a1dd-1051-4365-ae4b-06ea9ca14936.png`).

**What is tailored:** the person and the desk props. He already holds a brick phone and a laptop, matching persona B. The original desk has art books, a gold clock and a crystal glass, for an art director; for a data architect it carries rolled diagrams and binders. The suit, studio, chair, phone, laptop and pose stay.

**Hero plate edit prompt**

> Edit this photo: replace the man with a Black man in his late thirties with deep brown skin, a short neat beard, and long neat braids pulled back and falling to his shoulders, with a composed, assured expression. Keep everything else identical: the same pose and position, holding the retro brick phone to his ear with his right hand and the open silver laptop in his left hand at the same height and angle. Same outfit: boxy burgundy double-breasted suit over a black turtleneck with a gold chain. Same burgundy studio fading to warm cream at the floor, same burgundy leather office chair and same black glass desk at bottom left. On the desk, replace the stack of art books, gold clock and crystal glass with two rolled technical diagrams, a short stack of dark binders and a black coffee mug, in the same area of the desk. Same lighting, same camera angle and framing, photorealistic, no text, no logos.

**Dive clip prompt** (start frame = new plate 16:9, end frame = Valmonte case plate 16:9, 5 s, 16:9, no audio)

> Smooth cinematic camera push-in toward the open silver laptop in the man's left hand. The laptop turns square to camera and fills the frame while the man, desk and chair pass out of frame. Continuous single shot, no cuts, steady motion that slows into the final frame.

**Files that stay:** the Valmonte `casePlate` (`hf_20261204_135240_1f9d983c-…png`) and the shared `badge`. The Valmonte badge crop is `background-position:-203px -21px`; check it against the new head.

## Checks for C and D

- The braids and locs are longer than the original hair. Ask for them pulled back so they do not cover the laptop or change the shoulder outline much, and check the cutout keeps every loc and braid end.
- If the tool changes the desk more than asked, drop the desk sentence and keep the original props. The desk is outside every measurement, so either version works.
- Name the files `miravel-plate.png`, `miravel-cut.png`, `miravel-start-frame.png`, `miravel-end-frame.png` and the same with `valmonte-`, to match personas A and B.

## Status

The new plates and cutouts for all four personas are done and live in `assets/personas/`:

| Persona | Plate | Cutout | Dive start frame | Dive end frame |
|---|---|---|---|---|
| A: Noctara | `noctara-plate.png` | `noctara-cut.png` | `noctara-start-frame.png` | `noctara-end-frame.png` |
| B: Haldoren | `haldoren-plate.png` | `haldoren-cut.png` | `haldoren-start-frame.png` | `haldoren-end-frame.png` |
| C: Miravel | `miravel-plate.png` | `miravel-cut.png` | `miravel-start-frame.png` | `miravel-end-frame.png` |
| D: Valmonte | `valmonte-plate.png` | `valmonte-cut.png` | `valmonte-start-frame.png` | `valmonte-end-frame.png` |

The plates and cutouts are 2048×1360; the frames are 2048×1152. `docs/preview.html` loads the plates and cutouts from that folder.

The C and D plates, cutouts and start frames are the full-size 2048×1360 exports, and keep the brief's badge crops (`-216px -23px` and `-203px -21px`). The four laptop photos (`noctara-case.png`, `haldoren-case.png`, `miravel-case.png`, `valmonte-case.png`) and `badge.png` are in the same folder.

Still to make, after the hackathon: all four dive clips, from each persona's start and end frame with the dive clip prompts above. The laptop photos and badge are already local.
