# ActorVerse Database Design

## Core Tables

### 1. users (already exists)
- id (PK), openId (unique), name, email, loginMethod, role (user/admin), createdAt, updatedAt, lastSignedIn

### 2. actors
- id (PK), userId (FK to users), name, bio, category (Movies/Games/Bloggers/Anime), avatarUrl, portfolioUrl, verified (boolean), verificationStatus (pending/approved/rejected), createdAt, updatedAt

### 3. characters
- id (PK), actorId (FK to actors), name, description, imageUrl, exampleVideoUrl, createdAt, updatedAt

### 4. licenses
- id (PK), characterId (FK to characters), tier (Personal/Commercial/Enterprise), price (decimal), description, usageRights (text), maxGenerations (int), expiryDays (int), createdAt, updatedAt

### 5. orders
- id (PK), buyerId (FK to users), status (pending/completed/failed), totalAmount (decimal), stripePaymentIntentId, createdAt, updatedAt

### 6. order_items
- id (PK), orderId (FK to orders), licenseId (FK to licenses), quantity, price, createdAt

### 7. purchases (user licenses)
- id (PK), buyerId (FK to users), licenseId (FK to licenses), orderId (FK to orders), apiKey (unique), status (active/expired), expiryDate, generationsUsed, generationsLimit, createdAt, updatedAt

### 8. reviews
- id (PK), characterId (FK to characters), buyerId (FK to users), rating (1-5), comment, createdAt, updatedAt

### 9. kyc_verifications
- id (PK), actorId (FK to actors), documentType (passport/license/idCard), documentUrl, status (pending/approved/rejected), rejectionReason, submittedAt, reviewedAt, reviewedBy (FK to users/admin)

### 10. cart_items
- id (PK), userId (FK to users), licenseId (FK to licenses), quantity, addedAt

## Relationships
- users → actors (1:many, seller profile)
- actors → characters (1:many)
- characters → licenses (1:many)
- characters → reviews (1:many)
- users → orders (1:many, buyer)
- orders → order_items (1:many)
- order_items → licenses (many:1)
- users → purchases (1:many, buyer)
- purchases → licenses (many:1)
- actors → kyc_verifications (1:many)
- users → cart_items (1:many)
