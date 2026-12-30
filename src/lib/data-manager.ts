import { incidents, services } from './data';
import type { Incident, IncidentStatus, IncidentSeverity, Service } from './types';

type Subscriber = (incidents: Incident[]) => void;

class IncidentManager {
  private incidents: Incident[] = [];
  private subscribers: Subscriber[] = [];
  private intervalId: NodeJS.Timeout | null = null;
  private nextIncidentId: number;

  constructor(initialIncidents: Incident[]) {
    this.incidents = [...initialIncidents].sort((a,b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    const lastId = initialIncidents.reduce((max, inc) => {
        const idNum = parseInt(inc.id.split('-')[1]);
        return idNum > max ? idNum : max;
    }, 0);
    this.nextIncidentId = lastId + 1;
  }

  subscribe(callback: Subscriber) {
    this.subscribers.push(callback);
    // Immediately notify new subscriber with current data
    callback(this.incidents);
  }

  unsubscribe(callback: Subscriber) {
    this.subscribers = this.subscribers.filter(sub => sub !== callback);
  }

  private notify() {
    this.subscribers.forEach(sub => sub(this.incidents));
  }

  public getIncidents(): Incident[] {
    return this.incidents;
  }
  
  public addIncident(newIncidentData: Omit<Incident, 'id' | 'createdAt' | 'updatedAt' | 'status' | 'updatedBy'>) {
    const newIncident: Incident = {
        id: `INC-${String(this.nextIncidentId++).padStart(3, '0')}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'unresolved',
        updatedBy: 'system',
        ...newIncidentData,
    };
    this.incidents.unshift(newIncident);
    this.notify();
  }

  start() {
    if (this.intervalId) return; // Already running

    this.intervalId = setInterval(() => {
        const action = Math.random();

        // 60% chance to add a new incident
        if (action < 0.6) {
            const randomService = services[Math.floor(Math.random() * services.length)];
            const severities: IncidentSeverity[] = ['low', 'medium', 'high', 'critical'];
            const randomSeverity = severities[Math.floor(Math.random() * severities.length)];
            
            const titles = [
                `High latency on ${randomService.name}`,
                `500 errors on ${randomService.name}`,
                `Failed transactions on ${randomService.name}`,
                `Users unable to login via ${randomService.name}`,
                `Data sync issue with ${randomService.name}`,
            ];
            const randomTitle = titles[Math.floor(Math.random() * titles.length)];

            this.addIncident({
                title: randomTitle,
                description: `A new issue has been detected with ${randomService.name}.`,
                service: randomService.name,
                severity: randomSeverity,
            });

        // 30% chance to update an existing incident's status
        } else if (action < 0.9) {
            const unresolved = this.incidents.filter(i => i.status !== 'resolved');
            if (unresolved.length > 0) {
                const incidentToUpdate = unresolved[Math.floor(Math.random() * unresolved.length)];
                
                if (incidentToUpdate.status === 'unresolved') {
                    incidentToUpdate.status = 'investigating';
                } else if (incidentToUpdate.status === 'investigating') {
                    incidentToUpdate.status = 'resolved';
                    incidentToUpdate.resolvedAt = new Date().toISOString();
                }
                incidentToUpdate.updatedAt = new Date().toISOString();
                this.notify();
            }
        }
        // 10% chance do nothing
        
    }, 5000); // every 5 seconds
  }

  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }
}

export const incidentManager = new IncidentManager(incidents);
