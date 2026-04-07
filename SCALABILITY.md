# TaskFlow — Scalability Notes

## Current Architecture

```
Client (React) ──► Express API ──► MySQL
```

## Short-Term Improvements (0–3 months)

### Caching with Redis
- Cache frequently-read task lists per user
- Store JWT blacklists instead of querying DB on every request
- Session caching to reduce DB load

```js
// Example: cache task list per user for 60s
const key = `tasks:${userId}:${page}:${status}`;
const cached = await redis.get(key);
if (cached) return JSON.parse(cached);
const data = await Task.findAll(…);
await redis.setex(key, 60, JSON.stringify(data));
```

### Connection Pooling
- Already implemented via `mysql2` pool (connectionLimit: 10)
- Tune based on DB server capacity and expected concurrency

---

## Medium-Term (3–12 months)

### Horizontal Scaling
- Run multiple API instances behind a **load balancer** (Nginx / AWS ALB)
- Use **sticky sessions** or stateless JWT (already implemented)
- Share Redis across instances for cache consistency

```
           ┌──── API Instance 1 ─┐
Client ──► LB                   ├──► MySQL RDS (Primary)
           └──── API Instance 2 ─┘         │
                     │                  MySQL Replica
                   Redis                 (Read Replica)
```

### Read Replicas
- Route `SELECT` queries to read replica
- Reserve primary for `INSERT/UPDATE/DELETE`
- `mysql2` supports this via multiple pool configs

---

## Long-Term (12+ months)

### Microservices Split
Decompose by domain:
- **Auth Service** — login, register, token refresh
- **Task Service** — CRUD, filtering, assignment
- **Notification Service** — due-date reminders, emails
- **Admin Service** — user management, reporting

Communicate via:
- **REST** (sync, simple queries)
- **Message Queue** (RabbitMQ / Kafka) for async events (e.g., "task due soon")

### Database Per Service
- Each microservice owns its schema
- Event sourcing for cross-service data consistency
- Eventual consistency model

### API Gateway
- Single entry point (Kong / AWS API Gateway)
- Rate limiting, authentication, routing at gateway level
- Service discovery via Kubernetes

### Kubernetes Deployment
```yaml
# Auto-scale API pods 2–10 instances based on CPU
autoscaling:
  minReplicas: 2
  maxReplicas: 10
  targetCPUUtilizationPercentage: 70
```

---

## Observability (Any Stage)

| Tool            | Purpose                              |
|-----------------|--------------------------------------|
| Winston + ELK   | Structured logging & log aggregation |
| Prometheus      | Metrics collection                   |
| Grafana         | Dashboards & alerting                |
| Jaeger          | Distributed tracing                  |
| Sentry          | Error tracking                       |

---

## Security Scalability

- Move JWT secret rotation to **AWS Secrets Manager** or HashiCorp Vault
- Use **short-lived access tokens** (15m) + **refresh rotation** (already implemented)
- **WAF** (Web Application Firewall) in front of load balancer
- **OWASP Top 10** audit before production launch
