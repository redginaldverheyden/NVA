const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api/v1';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  getHeaders() {
    const token = localStorage.getItem('access_token');
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: Bearer  })
    };
  }

  async request(endpoint, options = {}) {
    const url = ${this.baseURL};
    const config = {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers
      }
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw { status: response.status, ...data };
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  // Auth
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  }

  async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
  }

  async verifyEmail(token) {
    return this.request('/auth/verify-email', {
      method: 'POST',
      body: JSON.stringify({ token })
    });
  }

  // Events
  async getEvents(params = {}) {
    const queryString = new URLSearchParams(params).toString();
    return this.request(/events?);
  }

  async getEvent(id) {
    return this.request(/events/);
  }

  async createEvent(eventData) {
    return this.request('/events', {
      method: 'POST',
      body: JSON.stringify(eventData)
    });
  }

  async deleteEvent(id) {
    return this.request(/events/, {
      method: 'DELETE'
    });
  }

  // RSVPs
  async createRSVP(eventId, additionalGuests = 0) {
    return this.request(/events//rsvp, {
      method: 'POST',
      body: JSON.stringify({ additional_guests: additionalGuests })
    });
  }

  async deleteRSVP(eventId) {
    return this.request(/events//rsvp, {
      method: 'DELETE'
    });
  }

  // Proposals
  async createProposal(proposalData) {
    return this.request('/proposals', {
      method: 'POST',
      body: JSON.stringify(proposalData)
    });
  }

  async getProposals(status = 'pending') {
    return this.request(/proposals?status=);
  }

  async approveProposal(id) {
    return this.request(/proposals//approve, {
      method: 'PUT'
    });
  }

  async rejectProposal(id, notes) {
    return this.request(/proposals//reject, {
      method: 'PUT',
      body: JSON.stringify({ review_notes: notes })
    });
  }
}

export default new ApiService();
