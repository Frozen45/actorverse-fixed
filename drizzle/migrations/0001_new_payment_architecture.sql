-- Drop old payment-related tables
DROP TABLE IF EXISTS `purchases`;
DROP TABLE IF EXISTS `order_items`;
DROP TABLE IF EXISTS `orders`;
DROP TABLE IF EXISTS `cart_items`;
DROP TABLE IF EXISTS `licenses`;

-- Create new license_terms table (replaces licenses)
CREATE TABLE `license_terms` (
  `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `characterId` int NOT NULL,
  `tier` enum('Personal','Commercial','Enterprise') NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `description` text,
  `usageRights` longtext,
  `durationDays` int,
  `restrictions` longtext,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `characterId` (`characterId`)
);

-- Create payment_methods table (seller's payment methods)
CREATE TABLE `payment_methods` (
  `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `actorId` int NOT NULL,
  `type` enum('stripe','paypal','bank','crypto','other') NOT NULL,
  `details` text NOT NULL,
  `isActive` boolean NOT NULL DEFAULT true,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `actorId` (`actorId`)
);

-- Create license_agreements table (agreements between buyer and seller)
CREATE TABLE `license_agreements` (
  `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `buyerId` int NOT NULL,
  `sellerId` int NOT NULL,
  `characterId` int NOT NULL,
  `licenseTermId` int NOT NULL,
  `status` enum('pending','active','expired','cancelled') NOT NULL DEFAULT 'pending',
  `startDate` timestamp,
  `endDate` timestamp,
  `price` decimal(10,2) NOT NULL,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `buyerId` (`buyerId`),
  KEY `sellerId` (`sellerId`),
  KEY `characterId` (`characterId`),
  KEY `licenseTermId` (`licenseTermId`)
);

-- Create payment_verifications table (verification of payments)
CREATE TABLE `payment_verifications` (
  `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `agreementId` int NOT NULL,
  `buyerId` int NOT NULL,
  `sellerId` int NOT NULL,
  `amount` decimal(10,2) NOT NULL,
  `paymentMethod` varchar(50) NOT NULL,
  `status` enum('pending','verified','disputed','rejected') NOT NULL DEFAULT 'pending',
  `proofUrl` text,
  `sellerConfirmed` boolean NOT NULL DEFAULT false,
  `adminNotes` text,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `agreementId` (`agreementId`),
  KEY `buyerId` (`buyerId`),
  KEY `sellerId` (`sellerId`)
);

-- Create disputes table (disputes between buyer and seller)
CREATE TABLE `disputes` (
  `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `agreementId` int NOT NULL,
  `buyerId` int NOT NULL,
  `sellerId` int NOT NULL,
  `type` enum('payment_issue','license_not_provided','other') NOT NULL,
  `description` text NOT NULL,
  `status` enum('open','in_review','resolved','closed') NOT NULL DEFAULT 'open',
  `resolution` text,
  `resolvedBy` int,
  `resolvedAt` timestamp,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `agreementId` (`agreementId`),
  KEY `buyerId` (`buyerId`),
  KEY `sellerId` (`sellerId`),
  KEY `resolvedBy` (`resolvedBy`)
);

-- Update conversations table to include agreementId
ALTER TABLE `conversations` ADD COLUMN `agreementId` int AFTER `characterId`;

-- Update reviews table to include sellerId and agreementId
ALTER TABLE `reviews` ADD COLUMN `sellerId` int AFTER `buyerId`;
ALTER TABLE `reviews` ADD COLUMN `agreementId` int AFTER `sellerId`;

-- Create seller_documents table (documents uploaded by sellers)
CREATE TABLE `seller_documents` (
  `id` int NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `actorId` int NOT NULL,
  `documentType` enum('passport','contract','photo','video') NOT NULL,
  `documentUrl` text NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `rejectionReason` text,
  `submittedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `reviewedAt` timestamp,
  `reviewedBy` int,
  `createdAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY `actorId` (`actorId`),
  KEY `reviewedBy` (`reviewedBy`)
);
