---
title: Anchor wheels and street furniture with soft contact shadows
kind: engine
size: M
---
Benches, bins and wheels can look suspended in shade. The light grid misses small objects and Fast skips the ambient occlusion pass in `engine/post.ts`.

**Do** Check actual ground contact first. Test a subtle local shadow under nearby parked tyres and the feet of benches or bins. Let it fade quickly away from the contact and with distance. Keep it aligned to slopes and stop it at kerbs and steps. Use a shared or batched approach.

Keep the existing sun shadows. Avoid double darkening on Balanced and Best, and keep Fast free of a new full-screen pass. Bicycle placement belongs to `kit:bike-parking`.

**Done when** the Schlossplatz benches and a parked car in shade look grounded on Fast and Best without black rings or shadows on adjacent walls. Check that driving away leaves no shadow behind. Include matched sun and shade pictures, draw calls and frame time on Balanced.
