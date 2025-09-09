const express = require('express');
const { validateItineraryRequest } = require('../middleware/validation');
const { generateItinerary } = require('../services/geminiService');

const router = express.Router();

router.post('/generate', validateItineraryRequest, async (req, res) => {
    try {
        const { 
            cityIds, 
            startDate, 
            endDate, 
            interests, 
            budget, 
            groupSizeRange,
            tripStyle,
            preferredStays,
            specialRequirements,
            calculatedDays,
            resolvedCities,
            groupInfo,
            tripStyleInfo,
            resolvedInterests,
            budgetInfo,
            resolvedStays
        } = req.body;

        // Generate itinerary using Gemini with all new parameters
        const itineraryResponse = await generateItinerary(
            resolvedCities, 
            resolvedInterests, 
            startDate, 
            endDate, 
            calculatedDays, 
            budgetInfo, 
            groupInfo,
            tripStyleInfo,
            resolvedStays,
            specialRequirements || ""
        );

        // Check if it's an error response
        if (typeof itineraryResponse === 'string' && itineraryResponse.startsWith('⚠️')) {
            return res.status(400).json({
                success: false,
                error: itineraryResponse
            });
        }

        // Validate response structure
        if (!itineraryResponse || typeof itineraryResponse !== 'object') {
            return res.status(500).json({
                success: false,
                error: 'Invalid response structure from AI service'
            });
        }

        if (!itineraryResponse.plans || !Array.isArray(itineraryResponse.plans)) {
            return res.status(500).json({
                success: false,
                error: 'Incomplete itinerary data received from AI service'
            });
        }

        // Send enhanced response with complete new structure
        res.json({
            success: true,
            data: {
                cities: resolvedCities,
                startDate,
                endDate,
                duration: calculatedDays,
                interests: resolvedInterests,
                budget: budgetInfo,
                groupInfo,
                tripStyle: tripStyleInfo,
                preferredStays: resolvedStays,
                specialRequirements: specialRequirements || null,
                plans: itineraryResponse.plans
            }
        });

    } catch (error) {
        console.error('Error generating itinerary:', error);
        res.status(500).json({
            success: false,
            error: 'Failed to generate itinerary',
            message: error.message
        });
    }
});

// // Placeholder for getting all itineraries
// router.get('/', (req, res) => {
//     res.status(501).json({ success: false, message: 'Not Implemented' });
// });

// // Placeholder for getting a single itinerary by ID
// router.get('/:id', (req, res) => {
//     res.status(501).json({ success: false, message: 'Not Implemented' });
// });

// // Placeholder for updating an itinerary
// router.put('/:id', (req, res) => {
//     res.status(501).json({ success: false, message: 'Not Implemented' });
// });

// // Placeholder for deleting an itinerary
// router.delete('/:id', (req, res) => {
//     res.status(501).json({ success: false, message: 'Not Implemented' });
// });

module.exports = router;

