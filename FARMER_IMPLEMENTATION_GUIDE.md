# Farmer Implementation Guide

Farmer dashboard, My Lands, My Plants, Water & Borewell, Government Schemes link directory, and Useful Links are available to authenticated farmer accounts. Government schemes are a link directory, not a curated scheme finder.

The public Find Nurseries page uses registered nursery profiles and shows a nursery only while it has active, non-sample marketplace listings. Directory results include business details and aggregated listed plant counts, but not owner names, private phone numbers, registration numbers or street addresses. Listing availability can change and should be confirmed with the nursery.

My Lands stores farmer-owned field boundaries, estimated area, water source and soil notes. Crop tracking is available on My Plants; previously saved land crop history remains preserved. Farmers can search places, mark corners, or collect GPS points while walking and edit those points. Area and GPS positions are estimates, not surveyed boundaries. Access to the internet is needed for the map, satellite tiles and place search; browser GPS requires permission and HTTPS or localhost. Firestore must be configured with writes enabled. Named plots group crop records; separate plot boundary mapping is not implemented. The seedling estimate applies to the whole field and relies on farmer-provided spacing. Marketplace matches are farmer-selected, not agronomic recommendations.

Water & Borewell and simple resource suggestions use saved field water sources and soil notes. State, plant health and weather-alert inputs remain unavailable. Soil report uploads, automatic weather or irrigation reminders, AI crop recommendations, irrigation schedules and soil diagnosis are not implemented. My Plants supports private timeline photos and displays simple local survival and stage reminders. Disease Detection, Crop Recommendations, Fertilizer Calculator, Irrigation Planning, Crop Protection and Devices remain hidden in farmer navigation.

The resource directory and notes are in `frontend/src/features/farmer/resources.js`. Recheck the links and helpline before release. Bhuvan-Bhujal information is indicative and does not replace a ground survey.

## My Plants implementation status

Available: farmer-owned land selection, plot names and typed estimates, the existing satellite land map with crop labels, planted/planned/history tabs, crop cards, planted and planned record forms, growth/treatment/survival timeline entries, survival percentages, and simple 14-day/30-day reminders. Planned crops do not count as planted or in survival statistics. Crop stages and health observations are explicitly farmer-entered. Plot and land areas are estimates, not surveys.

Available API (all require the `farmer` role and scope records by the authenticated uid):

| Area | Method | Endpoint | Status |
|---|---|---|---|
| Lands | GET/POST `/api/v1/farmer/fields`; PUT `/api/v1/farmer/fields/{field_id}` | Existing map/land CRUD | Available |
| Plots | GET/POST `/api/v1/farmer/plots` | Plot list/create | Available |
| Plots | PUT/DELETE `/api/v1/farmer/plots/{plot_id}` | Revision-checked update/delete; soft deletion and history | Available |
| Crops | GET/POST `/api/v1/farmer/crops` | Crop record list/create | Available |
| Crops | PUT/DELETE `/api/v1/farmer/crops/{crop_id}` | Revision-checked lifecycle update/delete; soft deletion and history | Available |
| Timeline | GET/POST `/api/v1/farmer/crops/{crop_id}/timeline` | Planting, growth, issues, treatments, harvest, watering, fertilizer and survival entries | Available |
| Timeline history | GET `/api/v1/farmer/crops/{crop_id}/history` | Audited crop record history | Available |

Not implemented: separate plot boundary drawing, server-side soil diagnosis, automatic weather/irrigation reminders, guaranteed crop suggestions, and AI-verified or certified crop outcomes. Timeline photos use the existing private upload flow. "What can I plant next?" offers general guidance, not a guarantee. Plot crop labels list current crops on the land map; they do not indicate geographic positions because plot boundaries are not recorded. Earlier My Lands crop-history records are shown separately and are not included in survival percentages. `/farmer/lands` redirects to the existing `/farms` land manager.
