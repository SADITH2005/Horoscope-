class HoroscopeDB {
    constructor() {
        if (!window.Dexie) return; // Guard
        this.db = new Dexie('HoroscopeDB');
        this.db.version(1).stores({
            charts: '++id, name, date, created_at'
        });
    }

    async saveChart(data) {
        if (!this.db) return;
        return await this.db.charts.add({
            name: data.name,
            date: data.date, 
            time: data.time,
            location: data.location,
            lat: data.lat,
            lng: data.lng,
            created_at: new Date()
        });
    }

    async getAllCharts() {
        if (!this.db) return [];
        return await this.db.charts.orderBy('created_at').reverse().toArray();
    }
    
    async deleteChart(id) {
        if (!this.db) return;
        return await this.db.charts.delete(id);
    }
}

if (window.Dexie) {
    window.db = new HoroscopeDB();
} else {
    console.warn("Dexie not loaded");
}
