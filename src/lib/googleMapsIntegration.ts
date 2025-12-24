// Google Maps API Integration for Lead Generation

export interface GoogleMapsConfig {
  apiKey: string;
  enabled: boolean;
  searchRadius: number; // in kilometers
  maxResults: number;
  businessTypes: string[];
}

export interface LocationFilter {
  city: string;
  state: string;
  country: string;
  radius: number;
  businessType: string;
  keywords?: string;
}

export interface GoogleBusinessLead {
  placeId: string;
  name: string;
  address: string;
  phone?: string;
  website?: string;
  rating?: number;
  totalRatings?: number;
  businessType: string;
  location: {
    lat: number;
    lng: number;
  };
  openingHours?: string[];
  photos?: string[];
  reviews?: any[];
  priceLevel?: number;
  isOpen?: boolean;
  leadScore: number;
  lastUpdated: string;
}

export class GoogleMapsLeadGenerator {
  private config: GoogleMapsConfig;
  private existingLeads: Set<string> = new Set();

  constructor(config: GoogleMapsConfig) {
    this.config = config;
  }

  async initializeExistingLeads() {
    try {
      // Load existing leads from database to avoid duplicates
      const { supabase } = await import('./supabase');
      const { data: leads } = await supabase
        .from('leads')
        .select('notes')
        .like('notes', '%Google Maps Place ID:%');

      if (leads) {
        leads.forEach(lead => {
          const match = lead.notes?.match(/Google Maps Place ID: ([a-zA-Z0-9_-]+)/);
          if (match) {
            this.existingLeads.add(match[1]);
          }
        });
      }
    } catch (error) {
      console.error('Error loading existing leads:', error);
    }
  }

  async searchBusinessesByLocation(filter: LocationFilter): Promise<GoogleBusinessLead[]> {
    if (!this.config.enabled) {
      throw new Error('Google Maps API is not enabled. Please enable it in settings.');
    }

    if (!this.config.apiKey || this.config.apiKey.trim() === '') {
      throw new Error('Google Maps API key is missing. Please add your API key in settings.');
    }

    await this.initializeExistingLeads();

    try {
      // Step 1: Geocode the location
      const coordinates = await this.geocodeLocation(`${filter.city}, ${filter.state}, ${filter.country}`);
      
      // Step 2: Search for businesses using Places API
      const businesses = await this.searchNearbyBusinesses(coordinates, filter);
      
      // Step 3: Filter out existing leads
      const newBusinesses = businesses.filter(business => !this.existingLeads.has(business.placeId));
      
      // Step 4: Get detailed information for each business
      const detailedLeads = await Promise.all(
        newBusinesses.map(business => this.getBusinessDetails(business))
      );

      // Step 5: Calculate lead scores and return
      return detailedLeads.map(lead => ({
        ...lead,
        leadScore: this.calculateLeadScore(lead),
        lastUpdated: new Date().toISOString()
      }));

    } catch (error) {
      console.error('Error searching businesses:', error);
      throw error;
    }
  }

  private async geocodeLocation(address: string): Promise<{ lat: number; lng: number }> {
    if (!this.config.apiKey || this.config.apiKey.trim() === '') {
      throw new Error('Google Maps API key is required for geocoding');
    }

    const response = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${this.config.apiKey}`
    );

    if (!response.ok) {
      throw new Error(`Geocoding failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.status === 'REQUEST_DENIED') {
      throw new Error('Google Maps API request denied. Please check your API key and ensure Geocoding API is enabled in Google Cloud Console.');
    }
    
    if (data.status === 'OVER_QUERY_LIMIT') {
      throw new Error('Google Maps API quota exceeded. Please check your billing settings in Google Cloud Console.');
    }
    
    if (data.status !== 'OK' || !data.results.length) {
      throw new Error(`Geocoding failed: ${data.status}. Please verify the location exists.`);
    }

    const location = data.results[0].geometry.location;
    return { lat: location.lat, lng: location.lng };
  }

  private async searchNearbyBusinesses(
    coordinates: { lat: number; lng: number }, 
    filter: LocationFilter
  ): Promise<Partial<GoogleBusinessLead>[]> {
    const searchQuery = filter.keywords 
      ? `${filter.businessType} ${filter.keywords}` 
      : filter.businessType;

    const response = await fetch(
      `https://maps.googleapis.com/maps/api/place/nearbysearch/json?` +
      `location=${coordinates.lat},${coordinates.lng}&` +
      `radius=${filter.radius * 1000}&` +
      `type=${this.getPlaceType(filter.businessType)}&` +
      `keyword=${encodeURIComponent(searchQuery)}&` +
      `key=${this.config.apiKey}`
    );

    if (!response.ok) {
      throw new Error(`Places search failed: ${response.statusText}`);
    }

    const data = await response.json();
    
    if (data.status !== 'OK') {
      throw new Error(`Places search failed: ${data.status}`);
    }

    return data.results.slice(0, this.config.maxResults).map((place: any) => ({
      placeId: place.place_id,
      name: place.name,
      address: place.vicinity,
      rating: place.rating,
      totalRatings: place.user_ratings_total,
      businessType: filter.businessType,
      location: {
        lat: place.geometry.location.lat,
        lng: place.geometry.location.lng
      },
      priceLevel: place.price_level,
      isOpen: place.opening_hours?.open_now,
      photos: place.photos?.map((photo: any) => 
        `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photo.photo_reference}&key=${this.config.apiKey}`
      )
    }));
  }

  private async getBusinessDetails(business: Partial<GoogleBusinessLead>): Promise<GoogleBusinessLead> {
    try {
      const response = await fetch(
        `https://maps.googleapis.com/maps/api/place/details/json?` +
        `place_id=${business.placeId}&` +
        `fields=name,formatted_address,formatted_phone_number,website,rating,user_ratings_total,opening_hours,reviews,price_level&` +
        `key=${this.config.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`Place details failed: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.status !== 'OK') {
        console.warn(`Place details failed for ${business.placeId}: ${data.status}`);
        // Return basic info if details fail
        return business as GoogleBusinessLead;
      }

      const details = data.result;
      
      return {
        placeId: business.placeId!,
        name: details.name || business.name!,
        address: details.formatted_address || business.address!,
        phone: details.formatted_phone_number,
        website: details.website,
        rating: details.rating || business.rating,
        totalRatings: details.user_ratings_total || business.totalRatings,
        businessType: business.businessType!,
        location: business.location!,
        openingHours: details.opening_hours?.weekday_text,
        photos: business.photos,
        reviews: details.reviews?.slice(0, 5), // Get first 5 reviews
        priceLevel: details.price_level || business.priceLevel,
        isOpen: business.isOpen,
        leadScore: 0, // Will be calculated later
        lastUpdated: new Date().toISOString()
      };

    } catch (error) {
      console.error(`Error getting details for ${business.placeId}:`, error);
      return business as GoogleBusinessLead;
    }
  }

  private calculateLeadScore(lead: GoogleBusinessLead): number {
    let score = 50; // Base score

    // Rating factor (0-40 points)
    if (lead.rating) {
      score += (lead.rating - 3) * 10; // +/- 20 points based on rating
    }

    // Number of ratings factor (0-20 points)
    if (lead.totalRatings) {
      if (lead.totalRatings > 100) score += 20;
      else if (lead.totalRatings > 50) score += 15;
      else if (lead.totalRatings > 20) score += 10;
      else if (lead.totalRatings > 5) score += 5;
    }

    // Contact information completeness (0-20 points)
    if (lead.phone) score += 10;
    if (lead.website) score += 10;

    // Business activity (0-10 points)
    if (lead.isOpen !== undefined) {
      score += lead.isOpen ? 10 : -5;
    }

    // Price level indicator (0-10 points)
    if (lead.priceLevel) {
      score += Math.min(lead.priceLevel * 2, 10);
    }

    // Recent reviews activity (0-10 points)
    if (lead.reviews && lead.reviews.length > 0) {
      const recentReviews = lead.reviews.filter(review => {
        const reviewDate = new Date(review.time * 1000);
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
        return reviewDate > sixMonthsAgo;
      });
      score += Math.min(recentReviews.length * 2, 10);
    }

    return Math.min(Math.max(score, 0), 100); // Clamp between 0-100
  }

  private getPlaceType(businessType: string): string {
    const typeMapping: { [key: string]: string } = {
      'Restaurant': 'restaurant',
      'Hotel': 'lodging',
      'Hospital': 'hospital',
      'School': 'school',
      'Bank': 'bank',
      'Gas Station': 'gas_station',
      'Pharmacy': 'pharmacy',
      'Shopping Mall': 'shopping_mall',
      'Gym': 'gym',
      'Beauty Salon': 'beauty_salon',
      'Car Repair': 'car_repair',
      'Real Estate': 'real_estate_agency',
      'Law Firm': 'lawyer',
      'Dentist': 'dentist',
      'Veterinarian': 'veterinary_care',
      'Accounting': 'accounting',
      'Insurance': 'insurance_agency',
      'Travel Agency': 'travel_agency',
      'Electronics Store': 'electronics_store',
      'Clothing Store': 'clothing_store',
      'Supermarket': 'supermarket'
    };

    return typeMapping[businessType] || 'establishment';
  }

  async saveLeadsToDatabase(leads: GoogleBusinessLead[]): Promise<void> {
    const { supabase } = await import('./supabase');
    
    const leadsData = leads.map(lead => ({
      first_name: this.extractFirstName(lead.name),
      last_name: this.extractLastName(lead.name),
      company: lead.name,
      email: null, // Google Maps doesn't provide email
      phone: lead.phone || null,
      source: 'Google Maps API',
      status: 'new' as const,
      priority: lead.leadScore >= 80 ? 'high' as const : 
                lead.leadScore >= 60 ? 'medium' as const : 'low' as const,
      estimated_value: this.estimateLeadValue(lead),
      notes: this.generateLeadNotes(lead),
      assigned_to: 'Sales Team'
    }));

    const { error } = await supabase
      .from('leads')
      .insert(leadsData);

    if (error) {
      throw new Error(`Failed to save leads: ${error.message}`);
    }

    // Update our cache of existing leads
    leads.forEach(lead => {
      this.existingLeads.add(lead.placeId);
    });
  }

  private extractFirstName(businessName: string): string {
    // Try to extract a person's name from business name
    const personalNamePatterns = [
      /^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+([A-Z][a-z]+)/,
      /^([A-Z][a-z]+)\s+(Clinic|Practice|Office|Services)$/,
      /^([A-Z][a-z]+)'s\s+/
    ];

    for (const pattern of personalNamePatterns) {
      const match = businessName.match(pattern);
      if (match) {
        return match[1].replace(/^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+/, '');
      }
    }

    // Default to business name
    return businessName.split(' ')[0];
  }

  private extractLastName(businessName: string): string {
    const personalNamePatterns = [
      /^(Dr\.|Mr\.|Mrs\.|Ms\.)\s+[A-Z][a-z]+\s+([A-Z][a-z]+)/,
      /^([A-Z][a-z]+)\s+([A-Z][a-z]+)\s+(Clinic|Practice|Office|Services)$/
    ];

    for (const pattern of personalNamePatterns) {
      const match = businessName.match(pattern);
      if (match) {
        return match[2];
      }
    }

    return '';
  }

  private estimateLeadValue(lead: GoogleBusinessLead): number {
    let baseValue = 1000; // Base value

    // Adjust based on business type
    const highValueTypes = ['Real Estate', 'Law Firm', 'Accounting', 'Insurance'];
    const mediumValueTypes = ['Hospital', 'Dentist', 'Veterinarian', 'Car Repair'];
    
    if (highValueTypes.includes(lead.businessType)) {
      baseValue *= 3;
    } else if (mediumValueTypes.includes(lead.businessType)) {
      baseValue *= 2;
    }

    // Adjust based on rating and reviews
    if (lead.rating && lead.rating > 4) {
      baseValue *= 1.5;
    }

    if (lead.totalRatings && lead.totalRatings > 100) {
      baseValue *= 1.3;
    }

    // Adjust based on price level
    if (lead.priceLevel && lead.priceLevel > 2) {
      baseValue *= 1.2;
    }

    return Math.round(baseValue);
  }

  private generateLeadNotes(lead: GoogleBusinessLead): string {
    const notes = [];
    
    notes.push(`Generated from Google Maps API`);
    notes.push(`Google Maps Place ID: ${lead.placeId}`);
    notes.push(`Business Type: ${lead.businessType}`);
    notes.push(`Address: ${lead.address}`);
    
    if (lead.rating) {
      notes.push(`Rating: ${lead.rating}/5 (${lead.totalRatings || 0} reviews)`);
    }
    
    if (lead.website) {
      notes.push(`Website: ${lead.website}`);
    }
    
    if (lead.openingHours && lead.openingHours.length > 0) {
      notes.push(`Hours: ${lead.openingHours[0]}`);
    }
    
    if (lead.priceLevel) {
      const priceText = ['Inexpensive', 'Moderate', 'Expensive', 'Very Expensive'][lead.priceLevel - 1];
      notes.push(`Price Level: ${priceText}`);
    }
    
    notes.push(`Lead Score: ${lead.leadScore}/100`);
    notes.push(`Generated: ${new Date(lead.lastUpdated).toLocaleString()}`);
    
    return notes.join('\n');
  }
}

// Export singleton instance
export const googleMapsLeadGenerator = new GoogleMapsLeadGenerator({
  apiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  enabled: !!import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
  searchRadius: 10, // 10km default
  maxResults: 20,
  businessTypes: [
    'Restaurant', 'Hotel', 'Hospital', 'School', 'Bank', 'Gas Station',
    'Pharmacy', 'Shopping Mall', 'Gym', 'Beauty Salon', 'Car Repair',
    'Real Estate', 'Law Firm', 'Dentist', 'Veterinarian', 'Accounting',
    'Insurance', 'Travel Agency', 'Electronics Store', 'Clothing Store', 'Supermarket'
  ]
});