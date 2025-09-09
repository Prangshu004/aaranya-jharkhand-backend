const { GoogleGenerativeAI } = require('@google/generative-ai');
// const dotenv = require('dotenv');
// dotenv.config();


// Initialize Gemini AI
const apiKey = process.env.GEMINI_API_KEY;
let genAI, model;


// Debugging Gemini API key presence
// console.log('geminiService.js: API Key exists:', !!apiKey);
// console.log('geminiService.js: API Key length:', apiKey ? apiKey.length : 0);

if (apiKey) {
    genAI = new GoogleGenerativeAI(apiKey);
    model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });
    console.log('✅ Gemini model 2.0-flash initialized successfully');
} else {
    console.warn('⚠️  Gemini API key not configured');
}

/**
 * Extract JSON from various response formats (markdown, code blocks, etc.)
 * @param {string} text - Raw response text
 * @returns {string} Cleaned JSON string
 */
function extractJSON(text) {
    if (!text) return text;
    
    // Remove markdown code block formatting
    let cleaned = text.replace(/```json\s*/gi, '').replace(/```\s*$/gi, '');
    
    // Remove any leading/trailing whitespace
    cleaned = cleaned.trim();
    
    // Try to find JSON object boundaries
    const jsonStart = cleaned.indexOf('{');
    const jsonEnd = cleaned.lastIndexOf('}');
    
    if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        cleaned = cleaned.substring(jsonStart, jsonEnd + 1);
    }
    
    return cleaned;
}

/**
 * Validate new comprehensive itinerary JSON structure
 * @param {Object} jsonObj - Parsed JSON object
 * @param {number} expectedDays - Expected number of days
 * @returns {boolean} True if structure is valid
 */
function validateItineraryStructure(jsonObj, expectedDays) {
    if (!jsonObj || typeof jsonObj !== 'object') return false;
    if (!jsonObj.plans || !Array.isArray(jsonObj.plans) || jsonObj.plans.length !== 3) return false;
    
    // Validate each plan
    for (const plan of jsonObj.plans) {
        if (!plan.brief || !plan.expanded) return false;
        
        // Validate brief structure
        const brief = plan.brief;
        if (!brief.heading || !brief.subHeading || !brief.dayNight || 
            !brief.keyDestinations || !brief.topExperiences || 
            !brief.ecoScore || !brief.destinations || !brief.bestFor) return false;
        
        // Validate expanded structure
        const expanded = plan.expanded;
        if (!expanded.heading || !expanded.subHeadings || !expanded.dayByDayPlan ||
            !expanded.investmentBreakdown || !expanded.expertTips || !expanded.localSecrets) return false;
    }
    
    return true;
}

/**
 * Generate travel itinerary using Google Gemini API
 * @param {Array} resolvedCities - Array of city objects with id, name, description
 * @param {Array} resolvedInterests - Array of interest objects with id, name, description
 * @param {string} startDate - Journey start date (YYYY-MM-DD)
 * @param {string} endDate - Journey end date (YYYY-MM-DD)
 * @param {number} calculatedDays - Number of travel days
 * @param {Object} budgetInfo - Budget category information object
 * @param {Object} groupInfo - Group size information object
 * @param {Object} tripStyleInfo - Trip style information object
 * @param {Array} resolvedStays - Array of preferred stay objects
 * @param {string} specialRequirements - Special requirements text
 * @returns {Promise<Object>} Generated itinerary object
 */
async function generateItinerary(resolvedCities, resolvedInterests, startDate, endDate, calculatedDays, budgetInfo, groupInfo, tripStyleInfo, resolvedStays, specialRequirements) {
    if (!apiKey || !model) {
        return "⚠️ GEMINI_API_KEY environment variable not set. Set it before running the app to generate itineraries.";
    }

    const interestNames = resolvedInterests.map(interest => interest.name).join(", ");
    const interestDescriptions = resolvedInterests.map(interest => `${interest.name}: ${interest.description}`).join("; ");
    const cityNames = resolvedCities.map(city => city.name).join(", ");
    const cityDescriptions = resolvedCities.map(city => `${city.name}: ${city.description}`).join("; ");
    const stayNames = resolvedStays.map(stay => stay.name).join(", ");
    const stayDescriptions = resolvedStays.map(stay => `${stay.name}: ${stay.description}`).join("; ");

    const prompt = `
    STRICTLY FOLLOW THE GIVEN INSTRUCTIONS
    Create 3 different ${calculatedDays}-day travel itineraries for Jharkhand state based on different themes/interests. All cities must be within Jharkhand state only.

    Journey Details:
    - Start Date: ${startDate}
    - End Date: ${endDate}
    - Duration: ${calculatedDays} days
    - Group Type: ${groupInfo.label} (${groupInfo.min}-${groupInfo.max} people)
    - Trip Style: ${tripStyleInfo.name} - ${tripStyleInfo.description}
    - Budget Category: ${budgetInfo.name} (${budgetInfo.range}) - ${budgetInfo.description}
    
    Suggested Destinations: ${cityDescriptions}
    Interests & Focus Areas: ${interestDescriptions}
    Preferred Accommodations: ${stayDescriptions}
    ${specialRequirements ? `Special Requirements: ${specialRequirements}` : ''}

    CRITICAL INSTRUCTIONS:
    1. Respond ONLY with valid JSON - no markdown, no code blocks, no additional text
    2. Do NOT wrap the JSON in triple backticks or any other formatting
    3. Start your response directly with the opening curly brace {
    4. End your response with the closing curly brace }
    5. Create 3 DIFFERENT themed itineraries based on different interests
    6. All activities, places, and experiences MUST be real and available in Jharkhand
    7. Use realistic pricing in Indian Rupees
    8. Include accurate weather information for the dates

    Required JSON format:
    {
      "plans": [
        {
          "brief": {
            "heading": "Ultimate Aaranya Wildlife Expedition",
            "subHeading": "Deep Forest Immersion with Rare Wildlife Encounters",
            "dayNight": "${calculatedDays} Days/${calculatedDays-1} Nights",
            "keyDestinations": ["Betla National Park", "Netarhat Queen of Chhotanagpur", "Hazaribagh National Park"],
            "topExperiences": ["Night Safari with thermal imaging to spot leopards", "Multi pitch rock climbing on 400ft granite walls", "Traditional tribal village immersion"],
            "ecoScore": "9/10",
            "destinations": 5,
            "bestFor": ["Wildlife photographers", "Adventure enthusiasts"]
          },
          "expanded": {
            "heading": "Ultimate Aaranya Wildlife Expedition",
            "subHeadings": {
              "Wildlife Encounters": [
                "Explore underground temple complexes hidden for centuries",
                "Ancient metallurgy workshop: Traditional iron-making techniques",
                "Visit manuscript libraries with Sanskrit texts dating back 800 years",
                "Night safari using thermal cameras to spot leopards and sloth bears",
                "Guided elephant migration path walks with naturalist"
              ],
              "Adventure Activities": [
                "Multi-pitch rock climbing on 400ft granite walls with certified instructors",
                "Canopy walk through ancient sal forests at 100ft height",
                "White water rafting in Subarnarekha river rapids",
                "Cave exploration in Kunda caves with spelunking equipment",
                "Paragliding from Netarhat hills with panoramic valley views"
              ],
              "Cultural Immersion": [
                "Traditional Santal village homestay with authentic tribal meals",
                "Learn ancient Jharkhand folk dances from village elders",
                "Participate in traditional rice beer (Handia) brewing process",
                "Witness tribal blacksmithing techniques passed down generations",
                "Join morning prayers at Baidyanath Jyotirlinga temple"
              ]
            },
            "dayByDayPlan": {
              "Day 1": {
                "heading": "Forest Gateway & First Encounters",
                "subHeading": "Ranchi to Betla National Park • Arrival and Orientation",
                "experiences": [
                  {
                    "startTime": "8:00 AM",
                    "heading": "Departure from Ranchi",
                    "description": "Private 4WD vehicle journey through scenic Jharkhand countryside with breakfast stops",
                    "timeRequired": "4 hours",
                    "price": "₹2,500"
                  },
                  {
                    "startTime": "12:00 PM",
                    "heading": "Betla National Park Entry",
                    "description": "Check into eco-lodge, equipment briefing, forest department permits, and orientation session",
                    "timeRequired": "2 hours",
                    "price": "₹1,200"
                  },
                  {
                    "startTime": "3:00 PM",
                    "heading": "Afternoon Wildlife Safari",
                    "description": "First safari in open jeep through core zone, spot deer, wild boar, and bird species",
                    "timeRequired": "3 hours",
                    "price": "₹3,500"
                  },
                  {
                    "startTime": "7:00 PM",
                    "heading": "Night Safari Preparation",
                    "description": "Thermal camera training, night vision equipment briefing, and safety protocols",
                    "timeRequired": "2 hours",
                    "price": "₹1,800"
                  }
                ],
                "food": {
                  "breakfast": {
                    "name": "Breakfast",
                    "place": "Hotel in Ranchi",
                    "description": "Fresh fruit platter & energy bars for journey",
                    "price": "₹350"
                  },
                  "lunch": {
                    "name": "Lunch",
                    "place": "Forest Rest House",
                    "description": "Traditional Jharkhand thali with rice, dal, and seasonal vegetables",
                    "price": "₹450"
                  },
                  "dinner": {
                    "name": "Dinner",
                    "place": "Eco-Lodge",
                    "description": "Grilled forest honey chicken with tribal rice and wild mushroom curry",
                    "price": "₹650"
                  }
                },
                "stay": [
                  {
                    "heading": "Aaranya Forest Lodge",
                    "subHeading": "Eco-Luxury Tented Camp",
                    "rating": "4.2/5"
                  }
                ],
                "transport": {
                  "heading": "Private 4WD Vehicle",
                  "description": "165 km • 4 hours from Ranchi to Betla"
                },
                "weather": {
                  "heading": "Cool morning, warm afternoon 18-26°C",
                  "sunrise": "06:15 AM",
                  "sunset": "05:45 PM"
                }
              }
            },
            "investmentBreakdown": {
              "accommodation": "25%",
              "transport": "20%",
              "activities": "30%",
              "meals": "15%",
              "guide": "8%",
              "miscellaneous": "2%"
            },
            "expertTips": [
              "Carry white or light-colored cotton clothing for temple visits",
              "Book forest permits 15 days in advance during peak season",
              "Carry high-quality binoculars for wildlife spotting",
              "Respect photography restrictions in sacred spaces",
              "Keep an open mind - some experiences may challenge preconceptions"
            ],
            "localSecrets": [
              "Hidden underground passage in Baidyanath temple complex - ask priest Pandit Ramji",
              "Traditional healer who uses 200+ forest herbs - consultation by appointment",
              "Secret waterfall accessible only during monsoon - local guide Ravi knows the path",
              "Ancient cave paintings in Hazaribagh hills - not marked on tourist maps",
              "Best sunrise viewpoint in Netarhat known only to local photographers"
            ]
          }
        }
      ]
    }

    IMPORTANT: Create 3 complete different plans following this exact structure. Each plan should have different themes (like Wildlife & Adventure, Cultural & Spiritual, Nature & Wellness, etc.) and different destinations within Jharkhand. Make sure all information is realistic and specific to Jharkhand state.
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();
        
        if (!text) {
            return "⚠️ Could not generate itinerary. Please try again.";
        }

        // Extract and parse JSON response
        try {
            // Extract JSON from response (handles markdown code blocks)
            const extractedJSON = extractJSON(text);
            const jsonResponse = JSON.parse(extractedJSON);
            
            // Validate the structure
            if (!validateItineraryStructure(jsonResponse, calculatedDays)) {
                console.error('Invalid itinerary structure:', jsonResponse);
                return "⚠️ AI returned incomplete itinerary structure. Please try again.";
            }
            
            return jsonResponse;
        } catch (parseError) {
            console.error('JSON parsing error:', parseError);
            console.log('Raw response:', text);
            console.log('Extracted JSON attempt:', extractJSON(text));
            return "⚠️ Invalid response format from AI. Please try again.";
        }
    } catch (error) {
        console.error('Gemini API error:', error);
        return `⚠️ Error generating itinerary: ${error.message}`;
    }
}

module.exports = {
    generateItinerary
};
