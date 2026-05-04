const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Case = require('./models/Case');
const { geocodeAddress } = require('./utils/geocoder');

dotenv.config();

mongoose.connect('mongodb://localhost:27017/people').then(async () => {
    console.log("Connected to DB");
    const cases = await Case.find({});
    let updatedCount = 0;
    
    for (const c of cases) {
        // If the location is missing or mock
        if (!c.locationData || !c.locationData.lat || c.locationData.lat === 0 || c.locationData.isMock) {
            console.log(`Geocoding case: ${c.fullName} - ${c.lastSeenLocation}`);
            const query = c.lastSeenLocation || "India"; 
            try {
                const loc = await geocodeAddress(query);
                if (loc) {
                    c.locationData = { ...loc, isMock: false };
                    await Case.updateOne({ _id: c._id }, { locationData: c.locationData });
                    console.log(` -> Success: [${loc.lat}, ${loc.lng}] (${loc.city || query})`);
                    updatedCount++;
                } else {
                    console.log(` -> Failed to find coordinates for: ${query}`);
                }
            } catch (err) {
                console.error(` -> HTTP Error for ${query}:`, err.message);
            }
            // OSM Nominatim requires 1 request per second max
            await new Promise(resolve => setTimeout(resolve, 1500));
        }
    }
    console.log(`Finished updating ${updatedCount} cases with accurate geological data.`);
    process.exit(0);
}).catch(err => {
    console.error("DB Connection Error:", err);
    process.exit(1);
});
