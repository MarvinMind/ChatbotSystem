// Industry and Sector data for cascading dropdowns

export interface IndustrySectorMap {
  [industry: string]: string[];
}

export const industrySectorMap: IndustrySectorMap = {
  "Manufacturing": [
    "Automotive",
    "Pharmaceuticals",
    "Food & Beverage",
    "Chemicals",
    "Textiles & Apparel",
    "Electronics",
    "Aerospace & Defense",
    "Industrial Equipment",
    "Consumer Goods",
    "Building Materials",
    "Packaging",
    "Paper & Pulp"
  ],
  "Healthcare": [
    "Hospitals & Health Systems",
    "Pharmaceuticals",
    "Medical Devices",
    "Biotechnology",
    "Healthcare Services",
    "Diagnostics",
    "Long-term Care",
    "Mental Health Services"
  ],
  "Oil & Gas and Petrochemicals": [
    "Upstream (Exploration & Production)",
    "Midstream (Transportation & Storage)",
    "Downstream (Refining & Marketing)",
    "Petrochemicals",
    "LNG Operations",
    "Offshore Operations"
  ],
  "Mining": [
    "Underground Coal",
    "Opencast Coal",
    "Gold",
    "Nickel",
    "Iron Ore",
    "Copper",
    "Precious Metals (Silver, Platinum)",
    "Mineral Processing",
    "Quarrying & Aggregates"
  ],
  "Logistics & Transportation": [
    "Shipping & Maritime",
    "Aviation",
    "Rail Transport",
    "Trucking & Road Freight",
    "Warehousing & Distribution",
    "Third-Party Logistics (3PL)",
    "Courier & Express Delivery",
    "Port Operations"
  ],
  "Energy & Utilities": [
    "Electric Power Generation",
    "Power Transmission & Distribution",
    "Water Utilities",
    "Gas Utilities",
    "Renewable Energy",
    "Nuclear Energy",
    "Waste Management"
  ],
  "Retail & Consumer": [
    "Supermarkets & Grocery",
    "Department Stores",
    "E-commerce",
    "Specialty Retail",
    "Fashion & Apparel",
    "Electronics & Appliances",
    "Home Improvement",
    "Automotive Retail"
  ],
  "Financial Services": [
    "Banking",
    "Insurance",
    "Investment Management",
    "Wealth Management",
    "Payments & Fintech",
    "Real Estate Investment",
    "Credit & Lending"
  ],
  "Technology & Telecommunications": [
    "Software Development",
    "IT Services & Consulting",
    "Telecommunications",
    "Data Centers & Cloud",
    "Semiconductors",
    "IT Hardware",
    "Cybersecurity"
  ],
  "Construction & Real Estate": [
    "Commercial Construction",
    "Residential Construction",
    "Infrastructure & Civil Engineering",
    "Real Estate Development",
    "Property Management",
    "Building Services"
  ],
  "Agriculture & Food Processing": [
    "Crop Production",
    "Livestock & Poultry",
    "Dairy Farming",
    "Food Processing",
    "Beverage Production",
    "Agricultural Equipment",
    "Forestry"
  ],
  "Professional Services": [
    "Consulting",
    "Legal Services",
    "Accounting & Audit",
    "Engineering Services",
    "Architecture",
    "Market Research",
    "Advertising & Marketing"
  ],
  "Public Sector & Government": [
    "Federal Government",
    "State/Provincial Government",
    "Local Government",
    "Public Education",
    "Public Healthcare",
    "Defense & Military",
    "Public Safety"
  ],
  "Hospitality & Tourism": [
    "Hotels & Resorts",
    "Restaurants & Food Service",
    "Travel Agencies",
    "Airlines",
    "Cruise Lines",
    "Entertainment & Recreation",
    "Event Management"
  ],
  "Education": [
    "Higher Education",
    "K-12 Education",
    "Vocational Training",
    "Online Education",
    "Educational Technology",
    "Corporate Training"
  ],
  "Media & Entertainment": [
    "Broadcasting",
    "Film & Video Production",
    "Publishing",
    "Music & Recording",
    "Gaming",
    "Sports & Recreation",
    "Digital Media"
  ]
};

export const industries = Object.keys(industrySectorMap).sort();

export const getSectorsForIndustry = (industry: string): string[] => {
  return industrySectorMap[industry] || [];
};
