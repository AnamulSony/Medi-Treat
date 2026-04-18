# Medi Treat Project Structure

This platform should start as a focused post-surgery home care system, not a broad healthcare marketplace.

The goal for version 1 is to let a patient request post-operative care at home, have the request reviewed by admin, and then assign exactly:

- `1 doctor`
- `1 doctor assistant / helper`

This gives you tighter operational control, better quality assurance, and a safer launch path.

## Product Direction

### Core Launch Focus

Start with one niche:

- post-surgery care at home

Do not expand into general healthcare services in version 1. That can come later after the workflow, staffing, pricing, and trust model are stable.

### Service Model

This should be an admin-controlled service platform.

That means:

- patients submit requests
- admin reviews every request
- admin can approve, reject, or adjust price
- admin assigns both doctor and helper
- providers do not self-pick jobs from an open marketplace

This is better for medical quality, pricing control, and service consistency.

## Recommended Stack

- Web admin: Next.js + shadcn/ui
- Backend API: FastAPI
- Database: MongoDB
- Cache / queue: Redis
- Real-time updates: WebSocket
- Maps and ETA: Google Maps API
- Mobile app 1: Flutter patient app
- Mobile app 2: Flutter provider app

## App Strategy

Use:

- `1 patient app`
- `1 provider app`
- `1 admin web panel`

For version 1, use a single provider app for both doctors and helpers.

The provider app should support role-based behavior:

- doctor screens
- helper screens

This is simpler and cleaner than creating separate apps for doctor and helper at the start.

## Recommended Monorepo Layout

```text
medi_treat/
  apps/
    admin-web/
      app/
      components/
      features/
      hooks/
      lib/
      public/
      styles/
      types/
      package.json
      tsconfig.json
      next.config.ts
    patient-app/
      lib/
        core/
        config/
        network/
        services/
        theme/
        utils/
        shared/
        features/
          auth/
          home/
          care_request/
          request_details/
          pricing/
          tracking/
          payments/
          history/
          notifications/
          profile/
      assets/
        images/
        icons/
      test/
      pubspec.yaml
    provider-app/
      lib/
        core/
        config/
        network/
        services/
        theme/
        utils/
        shared/
        features/
          auth/
          dashboard/
          assignments/
          active_visit/
          navigation/
          live_location/
          earnings/
          history/
          profile/
          verification/
          availability/
          notifications/
      assets/
        images/
        icons/
      test/
      pubspec.yaml
  services/
    api/
      app/
        api/
          v1/
            endpoints/
              auth.py
              patients.py
              providers.py
              care_requests.py
              assignments.py
              pricing.py
              tracking.py
              payments.py
              reviews.py
              notifications.py
              admin.py
        core/
          config.py
          security.py
          database.py
          websocket.py
        models/
          patient.py
          provider.py
          provider_document.py
          care_request.py
          assignment.py
          payment.py
          review.py
          notification.py
          location_update.py
          complaint.py
        schemas/
          auth.py
          patient.py
          provider.py
          care_request.py
          assignment.py
          payment.py
          review.py
          notification.py
        repositories/
          patient_repository.py
          provider_repository.py
          care_request_repository.py
          assignment_repository.py
        services/
          auth_service.py
          care_request_service.py
          admin_review_service.py
          assignment_service.py
          tracking_service.py
          payment_service.py
          notification_service.py
        db/
          seed/
        main.py
      tests/
        api/
        services/
      requirements/
        base.txt
        dev.txt
      .env.example
      Dockerfile
  packages/
    shared-types/
    shared-config/
    api-contracts/
  infra/
    docker/
    nginx/
    mongo/
    redis/
    terraform/
  docs/
    api/
    architecture/
    product/
    workflows/
  .env.example
  docker-compose.yml
  README.md
```

## Main Workflow

This should be the exact version 1 workflow:

1. Patient opens the Flutter app
2. Patient submits a post-surgery care request
3. Patient provides:
   - location
   - care type
   - preferred time
   - expected duration
   - offered budget
   - surgery note or condition note
4. Admin reviews the request
5. Admin can:
   - approve
   - reject
   - adjust final price
6. Admin assigns:
   - `1 doctor`
   - `1 helper`
7. Assigned doctor receives the case
8. Assigned doctor accepts or rejects
9. If accepted, service becomes active
10. Patient sees live location and ETA
11. Team reaches patient home
12. Service is completed
13. Payment is confirmed
14. Patient leaves rating and feedback

## What Each App Should Do

### `apps/admin-web`

Use this for:

- admin login
- dashboard
- request review
- approval or rejection
- final price adjustment
- doctor and helper assignment
- provider verification
- live service monitoring
- complaints and support
- reports and analytics

Main feature folders:

- `features/auth`
- `features/dashboard`
- `features/patients`
- `features/providers`
- `features/care-requests`
- `features/assignments`
- `features/pricing`
- `features/payments`
- `features/support`
- `features/reports`

### `apps/patient-app`

Use this app for patients or family members who need post-surgery support at home.

Main feature folders:

- `auth`
- `home`
- `care_request`
- `request_details`
- `pricing`
- `tracking`
- `payments`
- `history`
- `notifications`
- `profile`

### `apps/provider-app`

Use this app for both doctors and helpers.

Role-based access should determine what each provider sees.

Main feature folders:

- `auth`
- `dashboard`
- `assignments`
- `active_visit`
- `navigation`
- `live_location`
- `earnings`
- `history`
- `profile`
- `verification`
- `availability`
- `notifications`

## FastAPI Backend Structure

### `app/api/v1/endpoints`

Keep route files grouped by business domain.

- `auth.py`: login, refresh token, logout
- `patients.py`: patient profile, addresses, settings
- `providers.py`: provider profile, role, verification documents
- `care_requests.py`: create request, request details, request history
- `assignments.py`: assign doctor and helper, provider response, assignment details
- `pricing.py`: budget offer, admin price adjustment, final price summary
- `tracking.py`: live provider location and ETA
- `payments.py`: payment records and completion status
- `reviews.py`: feedback and rating
- `notifications.py`: push notification records
- `admin.py`: review queue, approval actions, provider management

### `app/models`

Suggested MongoDB collections:

- `patients`
- `providers`
- `provider_documents`
- `care_requests`
- `request_reviews`
- `assignments`
- `service_status_logs`
- `location_updates`
- `payments`
- `reviews`
- `notifications`
- `complaints`

### `app/services`

Put business logic here, not inside route files.

Examples:

- request review rules
- final pricing rules
- doctor and helper assignment rules
- provider availability checks
- service area validation
- payment workflow
- notification sending
- live tracking updates

## Provider Roles

For version 1, define these provider roles:

- `doctor`
- `helper`

Every approved care request must contain both roles before the visit can begin.

## Suggested Care Request Lifecycle

The core statuses should be:

1. `submitted`
2. `under_review`
3. `approved`
4. `rejected`
5. `assigned`
6. `accepted`
7. `on_the_way`
8. `arrived`
9. `in_service`
10. `completed`
11. `cancelled`

You may also want a pricing state:

- `offer_received`
- `price_adjusted`
- `final_price_confirmed`

## Suggested Initial API Scope

Build these first:

1. Authentication API
2. Patient profile API
3. Provider registration API
4. Provider verification API
5. Care request submission API
6. Admin review and approval API
7. Price adjustment API
8. Assignment API for doctor and helper
9. Booking and service status API
10. Live tracking API
11. Payment API
12. Review and rating API

## Suggested Frontend Build Order

1. Backend API foundation
2. Admin web panel
3. Patient Flutter app
4. Provider Flutter app
5. Real-time tracking improvements
6. Payment refinements
7. Analytics and reporting expansion

## MVP Recommendation

For version 1, keep it focused:

- patient can register and submit post-surgery care request
- patient can provide budget offer and condition note
- admin reviews every request
- admin can approve, reject, or change price
- admin assigns one doctor and one helper
- doctor can accept or reject
- patient can track live status
- providers can share location
- payment can be confirmed
- rating and history can be stored

Keep these for phase 2:

- broader healthcare services
- smart auto-dispatch
- advanced commission engine
- subscription plans
- deep analytics
- promotional or referral flows

## Recommended Next Scaffolding Order

1. Create root monorepo folders
2. Scaffold `services/api` with FastAPI
3. Define MongoDB models for patients, providers, care requests, and assignments
4. Scaffold `apps/admin-web` with Next.js and shadcn/ui
5. Scaffold `apps/patient-app` in Flutter
6. Scaffold `apps/provider-app` in Flutter
7. Add Docker Compose for FastAPI, MongoDB, and Redis
8. Define shared auth and API response format

## Naming Recommendation

Use these clear names:

- Patient app: `Medi Treat`
- Provider app: `Medi Treat Partner`
- Admin web: `Medi Treat Admin`

This keeps roles clear while the product stays centered on post-surgery care.

## Important Safety Notes

Show these clearly in the product:

- this is not an ambulance service
- this is not for emergency response
- services are delivered only after admin approval
- home visit care is limited to supported post-surgery cases

These rules should appear in both the patient experience and admin operations flow.
