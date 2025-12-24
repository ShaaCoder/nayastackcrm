// Lead Integration APIs and Services

export interface LeadIntegrationConfig {
  apiKey: string;
  baseUrl: string;
  enabled: boolean;
  syncFrequency: 'hourly' | 'daily' | 'weekly' | 'manual';
  leadScoreThreshold: number;
}

export interface ExternalLeadData {
  id: string;
  source: string;
  name: string;
  phone: string;
  email?: string;
  company?: string;
  location?: string;
  rating?: number;
  category?: string;
  description?: string;
  leadScore: number;
  createdAt: string;
  metadata?: Record<string, any>;
}

// JustDial API Integration
export class JustDialIntegration {
  private config: LeadIntegrationConfig;

  constructor(config: LeadIntegrationConfig) {
    this.config = config;
  }

  async fetchLeads(filters?: {
    location?: string;
    category?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<ExternalLeadData[]> {
    try {
      // In a real implementation, this would make actual API calls to JustDial
      const response = await fetch(`${this.config.baseUrl}/api/leads`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
        // Add query parameters for filters
      });

      if (!response.ok) {
        throw new Error(`JustDial API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform JustDial data to our format
      return data.leads.map((lead: any) => ({
        id: `jd_${lead.id}`,
        source: 'justdial',
        name: lead.business_name || lead.contact_person,
        phone: lead.mobile || lead.phone,
        email: lead.email,
        company: lead.business_name,
        location: `${lead.city}, ${lead.state}`,
        rating: lead.rating,
        category: lead.category,
        description: lead.description || lead.services,
        leadScore: this.calculateLeadScore(lead),
        createdAt: lead.created_date,
        metadata: {
          justdialId: lead.id,
          businessType: lead.business_type,
          verified: lead.verified,
          premium: lead.premium_listing
        }
      }));
    } catch (error) {
      console.error('JustDial integration error:', error);
      throw error;
    }
  }

  private calculateLeadScore(lead: any): number {
    let score = 50; // Base score
    
    // Rating factor
    if (lead.rating) {
      score += (lead.rating - 3) * 10; // +/- 20 points based on rating
    }
    
    // Verification factor
    if (lead.verified) score += 15;
    
    // Premium listing factor
    if (lead.premium_listing) score += 10;
    
    // Recent activity factor
    const daysSinceUpdate = Math.floor(
      (Date.now() - new Date(lead.last_updated).getTime()) / (1000 * 60 * 60 * 24)
    );
    if (daysSinceUpdate < 7) score += 10;
    else if (daysSinceUpdate < 30) score += 5;
    
    // Contact completeness
    if (lead.email) score += 5;
    if (lead.website) score += 5;
    
    return Math.min(Math.max(score, 0), 100); // Clamp between 0-100
  }
}

// Google My Business API Integration
export class GoogleMyBusinessIntegration {
  private config: LeadIntegrationConfig;

  constructor(config: LeadIntegrationConfig) {
    this.config = config;
  }

  async fetchLeads(filters?: {
    locationId?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<ExternalLeadData[]> {
    try {
      // Google My Business API call
      const response = await fetch(`${this.config.baseUrl}/v4/accounts/me/locations`, {
        headers: {
          'Authorization': `Bearer ${this.config.apiKey}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`Google My Business API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Transform Google data to our format
      return data.locations.flatMap((location: any) => 
        (location.reviews || []).map((review: any) => ({
          id: `gmb_${review.reviewId}`,
          source: 'google',
          name: review.reviewer.displayName,
          phone: this.extractPhoneFromReview(review.comment),
          email: this.extractEmailFromReview(review.comment),
          company: review.reviewer.profilePhotoUrl ? 'Business Owner' : undefined,
          location: `${location.address.locality}, ${location.address.administrativeArea}`,
          rating: review.starRating,
          category: location.primaryCategory?.displayName,
          description: review.comment,
          leadScore: this.calculateLeadScore(review, location),
          createdAt: review.createTime,
          metadata: {
            googleLocationId: location.name,
            reviewId: review.reviewId,
            businessName: location.title
          }
        }))
      );
    } catch (error) {
      console.error('Google My Business integration error:', error);
      throw error;
    }
  }

  private extractPhoneFromReview(comment: string): string {
    const phoneRegex = /(\+?\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}/;
    const match = comment.match(phoneRegex);
    return match ? match[0] : '';
  }

  private extractEmailFromReview(comment: string): string {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const match = comment.match(emailRegex);
    return match ? match[0] : '';
  }

  private calculateLeadScore(review: any, location: any): number {
    let score = 60; // Base score for Google leads
    
    // Rating factor
    if (review.starRating >= 4) score += 20;
    else if (review.starRating >= 3) score += 10;
    else score -= 10;
    
    // Comment length (engagement indicator)
    if (review.comment && review.comment.length > 100) score += 10;
    
    // Business verification
    if (location.metadata?.verified) score += 15;
    
    // Contact info in comment
    if (this.extractPhoneFromReview(review.comment)) score += 15;
    if (this.extractEmailFromReview(review.comment)) score += 10;
    
    return Math.min(Math.max(score, 0), 100);
  }
}

// Facebook Lead Ads Integration
export class FacebookLeadAdsIntegration {
  private config: LeadIntegrationConfig;

  constructor(config: LeadIntegrationConfig) {
    this.config = config;
  }

  async fetchLeads(filters?: {
    adAccountId?: string;
    campaignId?: string;
    dateFrom?: string;
    dateTo?: string;
  }): Promise<ExternalLeadData[]> {
    try {
      const response = await fetch(
        `${this.config.baseUrl}/v18.0/me/leadgen_forms`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Facebook API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      return data.data.flatMap((form: any) => 
        (form.leads?.data || []).map((lead: any) => ({
          id: `fb_${lead.id}`,
          source: 'facebook',
          name: this.extractFieldValue(lead.field_data, 'full_name') || 
                `${this.extractFieldValue(lead.field_data, 'first_name')} ${this.extractFieldValue(lead.field_data, 'last_name')}`,
          phone: this.extractFieldValue(lead.field_data, 'phone_number'),
          email: this.extractFieldValue(lead.field_data, 'email'),
          company: this.extractFieldValue(lead.field_data, 'company_name'),
          location: this.extractFieldValue(lead.field_data, 'city'),
          category: form.name,
          description: `Lead from Facebook campaign: ${form.name}`,
          leadScore: this.calculateLeadScore(lead, form),
          createdAt: lead.created_time,
          metadata: {
            facebookFormId: form.id,
            campaignName: form.name,
            adAccountId: filters?.adAccountId
          }
        }))
      );
    } catch (error) {
      console.error('Facebook integration error:', error);
      throw error;
    }
  }

  private extractFieldValue(fieldData: any[], fieldName: string): string {
    const field = fieldData.find(f => f.name === fieldName);
    return field ? field.values[0] : '';
  }

  private calculateLeadScore(lead: any, form: any): number {
    let score = 70; // Base score for Facebook leads (typically higher intent)
    
    // Completeness of information
    const completedFields = lead.field_data.length;
    score += Math.min(completedFields * 3, 20);
    
    // Recent lead
    const hoursOld = (Date.now() - new Date(lead.created_time).getTime()) / (1000 * 60 * 60);
    if (hoursOld < 24) score += 10;
    else if (hoursOld < 72) score += 5;
    
    return Math.min(Math.max(score, 0), 100);
  }
}

// LinkedIn Sales Navigator Integration
export class LinkedInSalesNavigatorIntegration {
  private config: LeadIntegrationConfig;

  constructor(config: LeadIntegrationConfig) {
    this.config = config;
  }

  async fetchLeads(filters?: {
    searchId?: string;
    keywords?: string;
    location?: string;
    industry?: string;
  }): Promise<ExternalLeadData[]> {
    try {
      const response = await fetch(
        `${this.config.baseUrl}/v2/people-search`,
        {
          headers: {
            'Authorization': `Bearer ${this.config.apiKey}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`LinkedIn API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      return data.elements.map((person: any) => ({
        id: `li_${person.id}`,
        source: 'linkedin',
        name: `${person.firstName?.localized?.en_US} ${person.lastName?.localized?.en_US}`,
        phone: '', // LinkedIn doesn't provide phone numbers directly
        email: '', // LinkedIn doesn't provide emails directly
        company: person.positions?.values?.[0]?.company?.name,
        location: person.location?.name,
        category: person.industry?.localized?.en_US,
        description: person.headline?.localized?.en_US,
        leadScore: this.calculateLeadScore(person),
        createdAt: new Date().toISOString(),
        metadata: {
          linkedinId: person.id,
          profileUrl: person.publicProfileUrl,
          connections: person.numConnections,
          industry: person.industry?.localized?.en_US
        }
      }));
    } catch (error) {
      console.error('LinkedIn integration error:', error);
      throw error;
    }
  }

  private calculateLeadScore(person: any): number {
    let score = 65; // Base score for LinkedIn leads
    
    // Position level
    const headline = person.headline?.localized?.en_US?.toLowerCase() || '';
    if (headline.includes('ceo') || headline.includes('founder')) score += 20;
    else if (headline.includes('director') || headline.includes('manager')) score += 15;
    else if (headline.includes('lead') || headline.includes('head')) score += 10;
    
    // Company size indicator
    if (person.positions?.values?.[0]?.company?.size) {
      const size = person.positions.values[0].company.size;
      if (size > 1000) score += 15;
      else if (size > 100) score += 10;
      else if (size > 10) score += 5;
    }
    
    // Network connections
    if (person.numConnections > 500) score += 10;
    else if (person.numConnections > 100) score += 5;
    
    return Math.min(Math.max(score, 0), 100);
  }
}

// Integration Manager
export class LeadIntegrationManager {
  private integrations: Map<string, any> = new Map();

  constructor() {
    // Initialize integrations with default configs
    this.setupIntegrations();
  }

  private setupIntegrations() {
    const defaultConfig: LeadIntegrationConfig = {
      apiKey: '',
      baseUrl: '',
      enabled: false,
      syncFrequency: 'daily',
      leadScoreThreshold: 50
    };

    this.integrations.set('justdial', new JustDialIntegration({
      ...defaultConfig,
      baseUrl: 'https://api.justdial.com'
    }));

    this.integrations.set('google', new GoogleMyBusinessIntegration({
      ...defaultConfig,
      baseUrl: 'https://mybusiness.googleapis.com'
    }));

    this.integrations.set('facebook', new FacebookLeadAdsIntegration({
      ...defaultConfig,
      baseUrl: 'https://graph.facebook.com'
    }));

    this.integrations.set('linkedin', new LinkedInSalesNavigatorIntegration({
      ...defaultConfig,
      baseUrl: 'https://api.linkedin.com'
    }));
  }

  async syncLeads(source: string, filters?: any): Promise<ExternalLeadData[]> {
    const integration = this.integrations.get(source);
    if (!integration) {
      throw new Error(`Integration not found: ${source}`);
    }

    try {
      const leads = await integration.fetchLeads(filters);
      return leads.filter(lead => lead.leadScore >= integration.config.leadScoreThreshold);
    } catch (error) {
      console.error(`Error syncing leads from ${source}:`, error);
      throw error;
    }
  }

  updateIntegrationConfig(source: string, config: Partial<LeadIntegrationConfig>) {
    const integration = this.integrations.get(source);
    if (integration) {
      integration.config = { ...integration.config, ...config };
    }
  }

  getIntegrationStatus(source: string): 'connected' | 'disconnected' | 'error' {
    const integration = this.integrations.get(source);
    if (!integration || !integration.config.enabled || !integration.config.apiKey) {
      return 'disconnected';
    }
    
    // In a real implementation, you would test the API connection
    return 'connected';
  }
}

// Export singleton instance
export const leadIntegrationManager = new LeadIntegrationManager();