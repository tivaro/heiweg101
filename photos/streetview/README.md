# Heiweg 101 — Google Street View references

[Open the image gallery](index.html) for **18 nearby camera positions**, including both directions along Heiweg and the northern junction approaches. The collection contains **17 April 2025 panoramas at 16384 × 8192 pixels** and **one July 2009 panorama at 13312 × 6656 pixels**. These are the highest source resolutions reported by their Google metadata, not enlarged browser screenshots.

## Files and source fidelity

- `native/*_original_tiles.zip`: original downloaded JPEG tile bytes, unchanged. These are the authoritative image sources.
- `native/*_z5.jpg`: assembled panoramas at native dimensions, JPEG re-encoded at quality 98 with no chroma subsampling. No scaling or sharpening.
- `house_views/`: 3600 × 3000 source-pixel crops, with a 64-pixel attribution footer; JPEG convenience copies. Crops remain at 1:1 source resolution.
- [Western entrance detail](details/entrance_west_native.png), [eastern entrance detail](details/entrance_east_native.png), and [gable/roof fittings](details/gable_west_native.png): focused PNG crops assembled directly from original tiles, without resizing. Source bounds and attribution are recorded in [details/sources.json](details/sources.json).
- `previews/`, `thumbnails/`, and [the contact sheet](candidate_contact_sheet.jpg): smaller browsing aids, explicitly not the full-resolution sources.
- [catalog.json](catalog.json): each panorama's coordinates, capture date, pixel dimensions, tile count, archive checksum, source URL, Maps link, crop bounds, and visibility notes.
- `metadata/`: public Google panorama metadata responses, preserving image dimensions, date, camera location/orientation, nearby panorama references, and provider attribution. No browser network logs, cookies, account tokens, or credentials were saved.

Imagery is **Google Street View / Google Maps, © Google**; the live viewer displayed © 2026 Google. Original imagery may also contain its embedded capture-year watermark. Provider attribution is retained on uploads and added below derived detail crops. This repository's code license does not grant a license to Google imagery.

## Coverage

The 18 candidates were selected from neighboring-camera metadata within approximately **65 m of the house center** (51.81420, 5.84964). Both street directions and the northern approaches are included. Some distant positions are heavily screened by trees, hedges, or neighboring buildings; these remain in the gallery to document the coverage boundary. One farther-west neighbor uses July 2009 imagery; its date is explicitly labeled.

The most useful facade views are **06** (`dr6UcKHwWPaIw-wqIu_JgA`, western oblique) and **08** (`MzVeDHuatDxnnxN70ewqdw`, eastern oblique). Views 04–05 show the west roof/dormer, and 09–15 add east-roof and junction context. The collection does not establish a complete rear-garden view or enumerate every historical panorama beyond this local candidate set.

Coordinates and camera bearings come from Google metadata, not a physical survey. Maps may label a camera “103 Heiweg” while the pictured entrance is number 101; the camera's street label is not the modeled house number.

## Reproduction

The downloader uses the public image endpoints observed in Google Maps, with ordinary User-Agent, Referer, and Origin headers. It sends no cookies or authentication credentials. The optional adaptive `fover` parameter is omitted so tiles retain the metadata's 512 × 512 source grid. The scripts require Python and Pillow, already available in this project's environment.

```sh
venv/bin/python photos/streetview/collect_sources.py dr6UcKHwWPaIw-wqIu_JgA MzVeDHuatDxnnxN70ewqdw
venv/bin/python photos/streetview/build_catalog.py
venv/bin/python photos/streetview/build_details.py
```

Pass the panorama IDs from `candidate_positions.json` to collect the entire set. Existing completed panoramas are reused. The collection depends on public service endpoints that may change. The source archives have been checked against expected tile counts, and their SHA-256 checksums are recorded in the catalog.

## Original screenshots

The supplied images below are preserved byte-for-byte. The front entrance upload explicitly labels April 2025 imagery; the oblique panorama was independently verified as April 2025. The tile close-up belongs to the same reference session, but omits the date label.

| File | Resolution | Source |
|---|---|---|
| [Entrance front](heiweg101_apr2025_entrance_front.png) | 744 × 1674 | Ties's upload `6C4m4A/image.png` |
| [Entrance oblique](heiweg101_apr2025_entrance_oblique.png) | 778 × 1592 | Ties's upload `NYVLA4/image.png` |
| [Window tiles](heiweg101_apr2025_window_tiles.png) | 700 × 412 | Ties's upload `vmcC4i/image.png` |
| [Eastern browser view](heiweg101_apr2025_east_position_wide.png) | 2942 × 1674 | Firefox capture, 29 November 2026; `qto4uDjL6LuAZzmPpIseIQ` |
| [Western browser view](heiweg101_apr2025_west_position_detail.png) | 2942 × 1674 | Firefox capture, 29 November 2026; `dr6UcKHwWPaIw-wqIu_JgA` |
| [Farther-west browser view](heiweg101_apr2025_far_west_position_detail.png) | 2942 × 1674 | Firefox capture, 29 November 2026; `phYmKSTnbfeZr6_PorFXZA` |

The last three are viewer screenshots with Google attribution and controls. Their screen dimensions are not panorama source resolution; use `native/` and `house_views/` for source-resolution references.

## Visible architectural details

- The cream fanlight above the door has **three columns by two rows**: six panes.
- The dark door leaf has **three upper glazed sections**, with a shallow arched top profile, and **two separate
  tall cream lower panels** divided by a dark central stile.
- The letterbox is a small horizontal metal fitting below the upper glazing.
- The red/yellow masonry continues a short distance around the entrance edge into the recess. The deeper
  reveal is plastered. The stone/brick underside of the arch also returns into the recess.
- The opening under the brick arch is clear; the photos do not show the model's former diagonal white infill.
- The porch ceiling reads as a flat soffit close to the arch opening's crown; it should not leave a tall void
  above the opening when viewed from below.
- The window tile panels have recurring dark-blue floral/star motifs, smaller blue marks, and a decorative
  lower border over a light background. They are more elaborate than alternating solid blue squares.

## Gable fittings

Ties identified the small projecting fitting between the two upper front windows as the **flagpole mount**.
It should be modeled separately from the flat wall anchors. The existing enlarged
[rectified front photo](../rectified/north_facade_ortho.png) helps distinguish its short projecting socket
from the long anchors.

The [native-resolution gable crop](details/gable_west_native.png) clearly shows **four slender dark diagonal stays**, two below each sloping verge. The upper pair are near the upper-window arches; the lower pair sit above their sill-course level. Small cream/white timber supports are visible beside the dark stays. These fittings should remain slender and close to the verge.

Four separate flat, pointed black wall anchors sit lower down in the masonry between the ground-floor arches. The center fitting between the upper windows projects away from the wall, consistent with Ties's identification as a flagpole socket. The same crop resolves repeated rounded ridge caps, ordinary profiled roof tiles, dark verge tiles, and cream verge boards.

## Proportion guidance

These are visual estimates for modeling, not surveyed dimensions. Perspective, occlusion, panoramic stitching,
and the unknown facade azimuth prevent a reliable metric depth measurement from these crops alone.

- In the nearly frontal crop, the fanlight frame occupies roughly **one quarter of the complete framed
  opening height**; its individual glazed rows are approximately equal in height.
- The visible arch's outside width is roughly **1.4–1.5 times the clear entrance opening width**.
  The top of the outer ring is cropped, so its full height cannot be measured from that image.
- The oblique crop shows a reveal band roughly **0.15–0.25 of the projected full doorway width**.
  The far jamb hides part of the fanlight; do not compare that band with only the remaining visible panes.
- A **600 mm recess** is a plausible modeling choice for a roughly **1100 mm opening**, within a broad
  **350–700 mm** visual estimate assuming a moderate oblique viewing angle. It is not an independently
  measured dimension. A short masonry return around **100–150 mm** is similarly a modeling interpretation.
- Keep the brick-course rhythm continuous when turning the masonry into the recess; use the existing
  facade/plan dimensions as the scale reference rather than treating screenshot pixels as millimeters.
