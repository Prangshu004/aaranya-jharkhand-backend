const JHARKHAND_CITIES = {
  1: { name: "Ranchi", description: "Capital; waterfalls & urban attractions" },
  2: { name: "Jamshedpur", description: "Steel city; Jubilee Park, Dalma Sanctuary" },
  3: { name: "Deoghar", description: "Baidyanath Jyotirlinga, pilgrim city" },
  4: { name: "Hazaribagh", description: "National Park, Canary Hill" },
  5: { name: "Giridih", description: "Parasnath Hills, Usri Falls" },
  6: { name: "Netarhat", description: "Hill station, sunsets" },
  7: { name: "Latehar (Betla)", description: "Betla National Park, Palamu Fort" },
  8: { name: "Dumka", description: "Maluti temples, Basukinath" },
  9: { name: "Chatra", description: "Kunda caves, waterfalls" },
  10: { name: "Ghatshila", description: "Subarnarekha river, Burudi Lake" },
  11: { name: "Patratu Valley", description: "Scenic drive, reservoir" },
  12: { name: "Bokaro", description: "City Park, Garga Dam" },
  13: { name: "Khunti", description: "Birthplace of Birsa Munda, Panchghagh Falls" },
  14: { name: "Gumla", description: "Anjan Dham, Nagpheni Hills" },
  15: { name: "Chaibasa", description: "Gateway to Saranda forest" },
  16: { name: "Sahibganj", description: "Rajmahal Hills, Ganga views" },
  17: { name: "Pakur", description: "Stone town, Rajmahal Hills access" },
  18: { name: "Simdega", description: "Tribal heartland, scenic region" },
  19: { name: "Godda", description: "Rajmahal Hills area, rural tourism" },
  20: { name: "Lohardaga", description: "Navratangarh Fort, religious sites" },
  21: { name: "Barhi (Hazaribagh)", description: "Gateway to Tilaiya Dam" },
  22: { name: "Mander (Ranchi)", description: "Historical Mander Fort" },
  23: { name: "Koderma", description: "Tilaiya Dam, scenic hills" },
  24: { name: "Tenughat (Bokaro)", description: "Tenughat Dam & Lake" }
};

const GROUP_SIZE_RANGES = {
  1: { label: "Solo", min: 1, max: 1 },
  2: { label: "Couple", min: 2, max: 2 },
  3: { label: "Small Group", min: 3, max: 4 },
  4: { label: "Medium Group", min: 5, max: 8 },
  5: { label: "Large Group", min: 9, max: 50 }
};

const TRIP_STYLES = {
  1: {
    name: "Guided Journey",
    description: "Expert-led tours with local guides and structured itineraries"
  },
  2: {
    name: "Independent Exploration", 
    description: "Self-guided adventures with flexible schedules and personal discovery"
  },
  3: {
    name: "Signature Experience",
    description: "Curated unique experiences showcasing the best of Jharkhand"
  },
  4: {
    name: "Premium Adventure",
    description: "High-end adventure activities with luxury amenities and services"
  }
};

const INTERESTS = {
  1: {
    name: "Nature and Wildlife",
    description: "Ancient forests, cascading waterfalls, rare wildlife safaris"
  },
  2: {
    name: "Tribal Heritage",
    description: "Indigenous cultures, Sacred Traditions, Authentic villages"
  },
  3: {
    name: "Extreme Adventures",
    description: "Adrenaline Sports, Mountain Expeditions, Thrill Activities"
  },
  4: {
    name: "Sacred Journeys",
    description: "Holy Temples, Meditation retreats, Spiritual Awakening"
  },
  5: {
    name: "Visual Storytelling",
    description: "Breathtaking Landscapes, Wildlife photography, Cultural portraits"
  },
  6: {
    name: "Culinary Exploration",
    description: "Traditional Tribal Cuisine, Cooking masterclasses, Food heritage"
  },
  7: {
    name: "Holistic Wellness",
    description: "Ayurvedic Healing, Yoga Retreats, Natural Therapies"
  },
  8: {
    name: "Ancient Mysteries",
    description: "Prehistoric Rock Art, Archaeological Wonders, Historical Sites"
  }
};

const BUDGET_CATEGORIES = {
  1: {
    name: "Forest Explorer",
    range: "Rs 2000-3000 per person per day",
    description: "Eco-lodges, Local Transport, Group Adventures, Basic Amenities"
  },
  2: {
    name: "Heritage Traveller",
    range: "Rs 3000-6000 per person per day", 
    description: "Heritage Hotels, Private Guides, Comfort Transport, Premium Experiences"
  },
  3: {
    name: "Luxury Explorer",
    range: "Rs 6000-8000 per person per day",
    description: "Luxury Resorts, Personal Concierge, Private Transport, Exclusive Experiences"
  },
  4: {
    name: "Elite Aranya",
    range: "Rs 9000+ per person per day",
    description: "Ultra-Luxury Accommodations"
  }
};

const PREFERRED_STAYS = {
  1: {
    name: "Tribal Homestay",
    description: "Live with indigenous families, authentic cultural immersion"
  },
  2: {
    name: "Heritage Palace",
    description: "Royal accommodation with regal ambiance, and modern luxury"
  },
  3: {
    name: "Eco-Luxury Resort",
    description: "Sustainable luxury amidst pristine forests"
  },
  4: {
    name: "Adventure Basecamp",
    description: "High altitude basecamps with stunning mountain views"
  },
  5: {
    name: "Canopy Treehouse",
    description: "Elevated stays in ancient tree canopies"
  },
  6: {
    name: "Wellness Sanctuary",
    description: "Healing centres focused on mind-body and rejuvenation"
  },
  7: {
    name: "Normal Hotels",
    description: "Well rated Hotels near popular tourist spots"
  }
};

function getCitiesByIds(cityIds) {
  return cityIds.map(id => ({
    id: parseInt(id),
    ...JHARKHAND_CITIES[parseInt(id)]
  })).filter(city => city.name);
}

function getGroupSizeRange(rangeId) {
  return GROUP_SIZE_RANGES[rangeId] || null;
}

function getTripStyle(styleId) {
  return TRIP_STYLES[styleId] || null;
}

function getInterestsByIds(interestIds) {
  return interestIds.map(id => ({
    id: parseInt(id),
    ...INTERESTS[parseInt(id)]
  })).filter(interest => interest.name);
}

function getBudgetCategory(budgetId) {
  return BUDGET_CATEGORIES[budgetId] || null;
}

function getPreferredStaysByIds(stayIds) {
  return stayIds.map(id => ({
    id: parseInt(id),
    ...PREFERRED_STAYS[parseInt(id)]
  })).filter(stay => stay.name);
}

function calculateDays(startDate, endDate) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diffTime = Math.abs(end - start);
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

module.exports = {
  JHARKHAND_CITIES,
  GROUP_SIZE_RANGES,
  TRIP_STYLES,
  INTERESTS,
  BUDGET_CATEGORIES,
  PREFERRED_STAYS,
  getCitiesByIds,
  getGroupSizeRange,
  getTripStyle,
  getInterestsByIds,
  getBudgetCategory,
  getPreferredStaysByIds,
  calculateDays
};