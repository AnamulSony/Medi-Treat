# Medi Treat Mobile UI Plan

This document defines the initial mobile UI direction for `Medi Treat` and `Medi Treat Partner`.

The design should closely follow the visual style of the reference Flutter app located at:

`C:\Users\Sony\Downloads\medi-help-main\medi-help-main`

## Design Goal

Keep the same visual language as the reference app and adapt it to the post-surgery home care workflow.

That means:

- warm and reassuring healthcare feel
- clean rounded cards
- soft background
- coral primary actions
- simple, calm layouts
- easy-to-read medical service flow

Do not redesign the style system for version 1.

## Reference Style Summary

Based on the reference app, the mobile UI should use:

- Primary color: `#FF7F50`
- Background color: `#FDFBF7`
- Text primary: `#1E1E1E`
- Text secondary: `#757575`
- Card background: `#FFFFFF`
- Error: `#D32F2F`
- Accent blue: `#D9EFFF`
- Accent green: `#D4F2E3`
- Border: `#E0E0E0`

## Typography

Use `Poppins` throughout the app.

Recommended hierarchy:

- Page hero/title: bold, large
- Section title: semi-bold
- Card title: semi-bold
- Body copy: regular
- Helper text: small, muted

Keep typography soft and modern, not clinical or overly corporate.

## Shape And Spacing

Use:

- Input radius: `12`
- Button radius: `12`
- Card radius: `16`
- Small chips/badges radius: `16-20`

Spacing rhythm:

- Page horizontal padding: `24`
- Card internal padding: `16`
- Gap between sections: `24`
- Small element spacing: `8-12`

## Shared Visual Rules

For both apps:

- prefer white cards on soft background
- use very light shadow only
- avoid dense layouts
- avoid dark heavy containers
- use accent panels for highlights
- use clear status chips and timeline components

## Patient App

### Product Role

This app is for patients or family members requesting post-surgery care at home.

### Patient App Visual Mood

The patient app should feel:

- calm
- supportive
- trustworthy
- easy to understand

It should look very close to the reference app.

### Patient App Initial Screens

Build these first:

1. Splash screen
2. Sign in screen
3. Phone verification screen
4. Home screen
5. Post-surgery care request form
6. Request summary screen
7. Active service tracking screen
8. Payment screen
9. Review and rating screen
10. History screen

### Patient Home Screen Layout

Suggested sections:

1. Greeting header
2. Main hero card:
   - “Post-Surgery Care At Home”
   - short reassurance message
   - primary CTA button
3. Care type chips:
   - wound dressing
   - injection support
   - follow-up visit
   - physiotherapy follow-up
4. Active request card if any
5. Upcoming visit card
6. Support/help card

### Patient Request Form Style

Use stacked white input cards or soft grouped sections.

Fields:

- care type
- surgery or condition note
- preferred date/time
- duration
- address/location
- budget offer

Use:

- large clear labels
- supportive helper text
- one primary CTA at the bottom

### Patient Tracking Screen

Base this strongly on the reference app’s order status screen.

Use:

- status badge
- doctor + helper team card
- ETA card
- location map section
- vertical progress timeline

Patient status flow:

1. approved
2. assigned
3. accepted
4. on_the_way
5. arrived
6. in_service
7. completed

### Patient Payment Screen

Style:

- summary card for service
- approved price card
- payment method tiles
- payment confirmation button

### Patient Review Screen

Style:

- thank-you card
- star rating row
- comment box
- submit button

Keep this screen warm and friendly, not transactional.

## Provider App

### Product Role

This app is for both:

- doctor
- helper

Use the same style system, but make the interface more operational.

### Provider App Visual Mood

The provider app should feel:

- clean
- efficient
- trustworthy
- focused

It should still match the patient app visually.

### Provider App Initial Screens

Build these first:

1. Splash screen
2. Sign in screen
3. Phone verification screen
4. Dashboard
5. Assignment details screen
6. Navigation/tracking screen
7. Service status update screen
8. Earnings/history screen
9. Profile and verification screen

### Provider Dashboard Layout

Suggested sections:

1. greeting and availability toggle
2. today summary row
3. current assignment card
4. pending assignment list
5. earnings preview card

### Provider Assignment Card

Card should show:

- patient name
- care type
- scheduled time
- location
- doctor/helper role marker
- status chip
- accept/reject actions

### Provider Active Visit Screen

Suggested sections:

1. patient summary card
2. map/navigation panel
3. visit status action buttons
4. quick call/message shortcuts
5. notes section

### Provider Status Action Design

Status buttons should be clear and sequential:

- Start trip
- Arrived
- Start service
- Complete service

Use the same rounded primary button style from the reference app.

## Shared Components To Build First

Create these reusable widgets first and keep them visually aligned with the reference app:

1. `PrimaryButton`
2. `CustomTextField`
3. `StatusChip`
4. `InfoCard`
5. `SectionHeader`
6. `CareTypeChip`
7. `ServiceTimeline`
8. `TeamMemberCard`
9. `PriceSummaryCard`
10. `EmptyStateCard`

## Theme Tokens To Reuse

Use one shared theme package or duplicated theme setup for both Flutter apps.

Core tokens:

- `AppColors.primary = Color(0xFFFF7F50)`
- `AppColors.background = Color(0xFFFDFBF7)`
- `AppColors.textPrimary = Color(0xFF1E1E1E)`
- `AppColors.textSecondary = Color(0xFF757575)`
- `AppColors.cardBackground = Colors.white`
- `AppColors.error = Color(0xFFD32F2F)`
- `AppColors.lightBlueAccent = Color(0xFFD9EFFF)`
- `AppColors.lightGreenAccent = Color(0xFFD4F2E3)`
- `AppColors.border = Color(0xFFE0E0E0)`

## Motion Guidance

Keep motion simple and light:

- fade/slide for screen entry
- bottom sheet for confirmation steps
- subtle progress/timeline transitions
- avoid flashy animation

## What Not To Change In V1

Do not change these unless necessary:

- color system
- typography family
- core button style
- card style
- input style
- soft background look

This helps maintain consistency with the reference app and speeds up development.

## Recommended Build Order

Build the mobile UI in this order:

1. shared theme and widgets
2. patient auth screens
3. patient home and care request flow
4. patient tracking screen
5. provider dashboard and assignment flow
6. provider active visit flow
7. payment and review screens

## Final Direction

For version 1:

- keep the reference app style
- specialize it for post-surgery home care
- use one clean design language across both apps
- make patient UI more reassuring
- make provider UI more operational

This is the fastest and safest way to get a polished mobile product early.
