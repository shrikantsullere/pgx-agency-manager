-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jul 01, 2026 at 07:12 AM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `pgx_gateway`
--

-- --------------------------------------------------------

--
-- Table structure for table `alert_settings`
--

CREATE TABLE `alert_settings` (
  `email` varchar(191) NOT NULL,
  `failoverAlert` tinyint(1) NOT NULL,
  `degradeAlert` tinyint(1) NOT NULL,
  `recoveryAlert` tinyint(1) NOT NULL,
  `dailyDigest` tinyint(1) NOT NULL,
  `id` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `aml_alerts`
--

CREATE TABLE `aml_alerts` (
  `alertId` varchar(191) NOT NULL,
  `entityId` varchar(191) NOT NULL,
  `entityName` varchar(191) NOT NULL,
  `entityType` varchar(191) NOT NULL,
  `alertType` varchar(191) NOT NULL,
  `transactionAmount` int(11) NOT NULL,
  `severity` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `investigatorId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `aml_investigations`
--

CREATE TABLE `aml_investigations` (
  `investigationId` varchar(191) NOT NULL,
  `alertId` varchar(191) NOT NULL,
  `investigatorNotes` varchar(191) NOT NULL,
  `actionTaken` varchar(191) NOT NULL,
  `escalated` tinyint(1) NOT NULL,
  `resolvedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `api_audit_logs`
--

CREATE TABLE `api_audit_logs` (
  `auditId` varchar(191) NOT NULL,
  `keyId` varchar(191) NOT NULL,
  `action` varchar(191) NOT NULL,
  `adminId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `api_keys`
--

CREATE TABLE `api_keys` (
  `keyId` varchar(191) NOT NULL,
  `keyName` varchar(191) NOT NULL,
  `environment` varchar(191) NOT NULL,
  `apiToken` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`permissions`)),
  `lastUsedAt` datetime(3) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `api_usage_logs`
--

CREATE TABLE `api_usage_logs` (
  `logId` varchar(191) NOT NULL,
  `keyId` varchar(191) NOT NULL,
  `endpoint` varchar(191) NOT NULL,
  `method` varchar(191) NOT NULL,
  `ipAddress` varchar(191) NOT NULL,
  `statusCode` int(11) NOT NULL,
  `timestamp` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `audit_exports`
--

CREATE TABLE `audit_exports` (
  `exportId` varchar(191) NOT NULL,
  `generatedBy` varchar(191) NOT NULL,
  `fileUrl` varchar(191) NOT NULL,
  `generatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `auditId` varchar(191) NOT NULL,
  `actionType` varchar(191) NOT NULL,
  `description` varchar(191) NOT NULL,
  `administratorId` varchar(191) NOT NULL,
  `administratorEmail` varchar(191) NOT NULL,
  `ipAddress` varchar(191) NOT NULL,
  `metadata` varchar(191) NOT NULL,
  `timestamp` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `auto_settlement_rules`
--

CREATE TABLE `auto_settlement_rules` (
  `ruleId` varchar(191) NOT NULL,
  `frequency` varchar(191) NOT NULL,
  `minimumThreshold` int(11) NOT NULL,
  `includedProcessors` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`includedProcessors`)),
  `enabled` tinyint(1) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `blocked_entities`
--

CREATE TABLE `blocked_entities` (
  `blockId` varchar(191) NOT NULL,
  `entityId` varchar(191) NOT NULL,
  `entityName` varchar(191) NOT NULL,
  `blockReason` varchar(191) NOT NULL,
  `blockedBy` varchar(191) NOT NULL,
  `blockedAt` datetime(3) NOT NULL,
  `status` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `block_policy_history`
--

CREATE TABLE `block_policy_history` (
  `policyId` varchar(191) NOT NULL,
  `blockId` varchar(191) NOT NULL,
  `oldSeverity` varchar(191) NOT NULL,
  `newSeverity` varchar(191) NOT NULL,
  `changedBy` varchar(191) NOT NULL,
  `changedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `broadcast_notifications`
--

CREATE TABLE `broadcast_notifications` (
  `broadcastId` varchar(191) NOT NULL,
  `title` varchar(191) NOT NULL,
  `message` varchar(191) NOT NULL,
  `category` varchar(191) NOT NULL,
  `targetAudience` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `scheduledAt` datetime(3) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `case_notes`
--

CREATE TABLE `case_notes` (
  `noteId` varchar(191) NOT NULL,
  `caseId` varchar(191) NOT NULL,
  `note` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `case_timeline`
--

CREATE TABLE `case_timeline` (
  `timelineId` varchar(191) NOT NULL,
  `caseId` varchar(191) NOT NULL,
  `actionBy` varchar(191) NOT NULL,
  `actionType` varchar(191) NOT NULL,
  `notes` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `compliance_metrics`
--

CREATE TABLE `compliance_metrics` (
  `metricId` varchar(191) NOT NULL,
  `approvalRate` int(11) NOT NULL,
  `processingTime` int(11) NOT NULL,
  `amlResolutionRate` int(11) NOT NULL,
  `filingCount` int(11) NOT NULL,
  `reportingPeriod` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `compliance_reports`
--

CREATE TABLE `compliance_reports` (
  `reportId` varchar(191) NOT NULL,
  `reportType` varchar(191) NOT NULL,
  `reportingPeriod` varchar(191) NOT NULL,
  `generatedBy` varchar(191) NOT NULL,
  `generatedAt` datetime(3) NOT NULL,
  `reportUrl` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `compliance_timeline_events`
--

CREATE TABLE `compliance_timeline_events` (
  `eventId` varchar(191) NOT NULL,
  `eventType` varchar(191) NOT NULL,
  `entityName` varchar(191) NOT NULL,
  `entityId` varchar(191) NOT NULL,
  `category` varchar(191) NOT NULL,
  `description` varchar(191) NOT NULL,
  `severity` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `connected_accounts`
--

CREATE TABLE `connected_accounts` (
  `connectionId` varchar(191) NOT NULL,
  `userId` varchar(191) NOT NULL,
  `provider` varchar(191) NOT NULL,
  `accountEmail` varchar(191) NOT NULL,
  `connectedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `countries`
--

CREATE TABLE `countries` (
  `countryId` varchar(191) NOT NULL,
  `countryName` varchar(191) NOT NULL,
  `countryCode` varchar(191) NOT NULL,
  `region` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `merchantCount` int(11) NOT NULL,
  `paymentMethodCount` int(11) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `country_audit_logs`
--

CREATE TABLE `country_audit_logs` (
  `logId` varchar(191) NOT NULL,
  `countryId` varchar(191) NOT NULL,
  `action` varchar(191) NOT NULL,
  `performedBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `country_compliance`
--

CREATE TABLE `country_compliance` (
  `complianceId` varchar(191) NOT NULL,
  `countryId` varchar(191) NOT NULL,
  `sanctionsEnabled` tinyint(1) NOT NULL,
  `highRisk` tinyint(1) NOT NULL,
  `notes` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `currencies`
--

CREATE TABLE `currencies` (
  `assetId` varchar(191) NOT NULL,
  `assetCode` varchar(191) NOT NULL,
  `assetName` varchar(191) NOT NULL,
  `assetType` varchar(191) NOT NULL,
  `exchangeRateUSD` int(11) NOT NULL,
  `conversionFee` int(11) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `currency_audit_logs`
--

CREATE TABLE `currency_audit_logs` (
  `logId` varchar(191) NOT NULL,
  `assetId` varchar(191) NOT NULL,
  `action` varchar(191) NOT NULL,
  `performedBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `dashboard_metrics`
--

CREATE TABLE `dashboard_metrics` (
  `totalGatewayRevenue` int(11) NOT NULL,
  `todayVolume` int(11) NOT NULL,
  `activeMerchants` int(11) NOT NULL,
  `failedTransactionRate` int(11) NOT NULL,
  `systemStatus` varchar(191) NOT NULL,
  `lastUpdated` datetime(3) NOT NULL,
  `id` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `entity_reviews`
--

CREATE TABLE `entity_reviews` (
  `reviewId` varchar(191) NOT NULL,
  `blockId` varchar(191) NOT NULL,
  `reviewNotes` varchar(191) NOT NULL,
  `reviewerId` varchar(191) NOT NULL,
  `reviewStatus` varchar(191) NOT NULL,
  `reviewedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `event_filters`
--

CREATE TABLE `event_filters` (
  `filterId` varchar(191) NOT NULL,
  `filterName` varchar(191) NOT NULL,
  `filterType` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `failover_events`
--

CREATE TABLE `failover_events` (
  `eventId` varchar(191) NOT NULL,
  `sourceProcessor` varchar(191) NOT NULL,
  `targetProcessor` varchar(191) NOT NULL,
  `triggerReason` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `failoverAt` datetime(3) NOT NULL,
  `recoveredAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `failover_triggers`
--

CREATE TABLE `failover_triggers` (
  `triggerId` varchar(191) NOT NULL,
  `triggerName` varchar(191) NOT NULL,
  `enabled` tinyint(1) NOT NULL,
  `threshold` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `faq_articles`
--

CREATE TABLE `faq_articles` (
  `faqId` varchar(191) NOT NULL,
  `question` varchar(191) NOT NULL,
  `answer` varchar(191) NOT NULL,
  `category` varchar(191) NOT NULL,
  `views` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `fee_configurations`
--

CREATE TABLE `fee_configurations` (
  `configId` varchar(191) NOT NULL,
  `merchantShare` int(11) NOT NULL,
  `gatewayRevenue` int(11) NOT NULL,
  `processorFee` int(11) NOT NULL,
  `networkFee` int(11) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `fee_rules`
--

CREATE TABLE `fee_rules` (
  `ruleId` varchar(191) NOT NULL,
  `ruleName` varchar(191) NOT NULL,
  `merchantScope` varchar(191) NOT NULL,
  `feePercentage` int(11) NOT NULL,
  `fixedFee` int(11) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `flagged_entities`
--

CREATE TABLE `flagged_entities` (
  `flagId` varchar(191) NOT NULL,
  `entityId` varchar(191) NOT NULL,
  `entityName` varchar(191) NOT NULL,
  `reason` varchar(191) NOT NULL,
  `flaggedBy` varchar(191) NOT NULL,
  `flaggedAt` datetime(3) NOT NULL,
  `status` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `fraud_alerts`
--

CREATE TABLE `fraud_alerts` (
  `alertId` varchar(191) NOT NULL,
  `entityName` varchar(191) NOT NULL,
  `entityType` varchar(191) NOT NULL,
  `fraudType` varchar(191) NOT NULL,
  `amount` int(11) NOT NULL,
  `transactionCount` int(11) NOT NULL,
  `severity` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `fraud_investigations`
--

CREATE TABLE `fraud_investigations` (
  `investigationId` varchar(191) NOT NULL,
  `alertId` varchar(191) NOT NULL,
  `analystNotes` varchar(191) NOT NULL,
  `actionTaken` varchar(191) NOT NULL,
  `investigatorId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `fx_rate_history`
--

CREATE TABLE `fx_rate_history` (
  `rateId` varchar(191) NOT NULL,
  `assetId` varchar(191) NOT NULL,
  `exchangeRate` int(11) NOT NULL,
  `source` varchar(191) NOT NULL,
  `syncedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `gateway_fees`
--

CREATE TABLE `gateway_fees` (
  `feeId` varchar(191) NOT NULL,
  `basePlatformFee` int(11) NOT NULL,
  `fixedTransactionFee` int(11) NOT NULL,
  `whiteLabelMarkup` int(11) NOT NULL,
  `updatedBy` varchar(191) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `geo_routing_rules`
--

CREATE TABLE `geo_routing_rules` (
  `ruleId` varchar(191) NOT NULL,
  `regionName` varchar(191) NOT NULL,
  `countries` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`countries`)),
  `processorId` varchar(191) NOT NULL,
  `processorName` varchar(191) NOT NULL,
  `priority` int(11) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `investigation_cases`
--

CREATE TABLE `investigation_cases` (
  `caseId` varchar(191) NOT NULL,
  `entityName` varchar(191) NOT NULL,
  `entityId` varchar(191) NOT NULL,
  `caseType` varchar(191) NOT NULL,
  `priority` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `assignedTo` varchar(191) NOT NULL,
  `description` varchar(191) NOT NULL,
  `openedAt` datetime(3) NOT NULL,
  `resolvedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `kyc_documents`
--

CREATE TABLE `kyc_documents` (
  `documentId` varchar(191) NOT NULL,
  `kycId` varchar(191) NOT NULL,
  `documentType` varchar(191) NOT NULL,
  `documentUrl` varchar(191) NOT NULL,
  `verificationStatus` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `kyc_reviews`
--

CREATE TABLE `kyc_reviews` (
  `reviewId` varchar(191) NOT NULL,
  `kycId` varchar(191) NOT NULL,
  `decision` varchar(191) NOT NULL,
  `reviewNotes` varchar(191) NOT NULL,
  `reviewerId` varchar(191) NOT NULL,
  `reviewedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `kyc_submissions`
--

CREATE TABLE `kyc_submissions` (
  `kycId` varchar(191) NOT NULL,
  `merchantId` varchar(191) NOT NULL,
  `entityName` varchar(191) NOT NULL,
  `entityType` varchar(191) NOT NULL,
  `submittedAt` datetime(3) NOT NULL,
  `riskLevel` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `reviewedBy` varchar(191) NOT NULL,
  `reviewedAt` datetime(3) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `markup_rules`
--

CREATE TABLE `markup_rules` (
  `ruleId` varchar(191) NOT NULL,
  `transactionType` varchar(191) NOT NULL,
  `processorBase` int(11) NOT NULL,
  `gatewayMarkup` int(11) NOT NULL,
  `totalFee` int(11) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `merchants`
--

CREATE TABLE `merchants` (
  `merchantId` varchar(191) NOT NULL,
  `companyName` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `phone` varchar(191) NOT NULL,
  `subscriptionPlan` varchar(191) NOT NULL,
  `revenue` int(11) NOT NULL,
  `status` varchar(191) NOT NULL,
  `country` varchar(191) NOT NULL,
  `website` varchar(191) NOT NULL,
  `apiKey` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `merchant_fee_rules`
--

CREATE TABLE `merchant_fee_rules` (
  `ruleId` varchar(191) NOT NULL,
  `merchantId` varchar(191) NOT NULL,
  `merchantName` varchar(191) NOT NULL,
  `merchantType` varchar(191) NOT NULL,
  `globalFeePercentage` int(11) NOT NULL,
  `globalFixedFee` int(11) NOT NULL,
  `customFeePercentage` int(11) NOT NULL,
  `customFixedFee` int(11) NOT NULL,
  `overrideReason` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `merchant_subscriptions`
--

CREATE TABLE `merchant_subscriptions` (
  `subscriptionId` varchar(191) NOT NULL,
  `merchantId` varchar(191) NOT NULL,
  `planId` varchar(191) NOT NULL,
  `startDate` datetime(3) NOT NULL,
  `endDate` datetime(3) NOT NULL,
  `status` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `monthly_revenue_history`
--

CREATE TABLE `monthly_revenue_history` (
  `month` varchar(191) NOT NULL,
  `year` int(11) NOT NULL,
  `revenueAmount` int(11) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `id` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notification_audit_logs`
--

CREATE TABLE `notification_audit_logs` (
  `auditId` varchar(191) NOT NULL,
  `broadcastId` varchar(191) NOT NULL,
  `action` varchar(191) NOT NULL,
  `adminId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notification_deliveries`
--

CREATE TABLE `notification_deliveries` (
  `deliveryId` varchar(191) NOT NULL,
  `broadcastId` varchar(191) NOT NULL,
  `merchantId` varchar(191) NOT NULL,
  `deliveryStatus` varchar(191) NOT NULL,
  `deliveredAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notification_preferences`
--

CREATE TABLE `notification_preferences` (
  `userId` varchar(191) NOT NULL,
  `lobbyInvites` tinyint(1) NOT NULL,
  `chatMentions` tinyint(1) NOT NULL,
  `walletActivity` tinyint(1) NOT NULL,
  `marketingOffers` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `platform_settings`
--

CREATE TABLE `platform_settings` (
  `settingId` varchar(191) NOT NULL,
  `maintenanceMode` tinyint(1) NOT NULL,
  `sandboxEnvironment` tinyint(1) NOT NULL,
  `force2FA` tinyint(1) NOT NULL,
  `strictIPWhitelisting` tinyint(1) NOT NULL,
  `updatedBy` varchar(191) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `processor_dashboard`
--

CREATE TABLE `processor_dashboard` (
  `dashboardId` varchar(191) NOT NULL,
  `total24hVolume` int(11) NOT NULL,
  `activeNodes` int(11) NOT NULL,
  `totalNodes` int(11) NOT NULL,
  `approvalRate` int(11) NOT NULL,
  `criticalAlerts` int(11) NOT NULL,
  `generatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `processor_fees`
--

CREATE TABLE `processor_fees` (
  `processorId` varchar(191) NOT NULL,
  `processorName` varchar(191) NOT NULL,
  `feePercentage` int(11) NOT NULL,
  `updatedBy` varchar(191) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `processor_logs`
--

CREATE TABLE `processor_logs` (
  `logId` varchar(191) NOT NULL,
  `timestamp` datetime(3) NOT NULL,
  `processorName` varchar(191) NOT NULL,
  `transactionId` varchar(191) NOT NULL,
  `endpoint` varchar(191) NOT NULL,
  `requestMethod` varchar(191) NOT NULL,
  `statusCode` int(11) NOT NULL,
  `latencyMs` int(11) NOT NULL,
  `requestPayload` varchar(191) NOT NULL,
  `responsePayload` varchar(191) NOT NULL,
  `ipAddress` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `processor_metrics`
--

CREATE TABLE `processor_metrics` (
  `metricId` varchar(191) NOT NULL,
  `processorName` varchar(191) NOT NULL,
  `successRate` int(11) NOT NULL,
  `chargebackRate` int(11) NOT NULL,
  `refundRate` int(11) NOT NULL,
  `transactionVolume` int(11) NOT NULL,
  `reportingPeriod` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `processor_monitors`
--

CREATE TABLE `processor_monitors` (
  `monitorId` varchar(191) NOT NULL,
  `processorName` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `pingMs` int(11) NOT NULL,
  `loadPercentage` int(11) NOT NULL,
  `successRate` int(11) NOT NULL,
  `lastCheckedAt` datetime(3) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `processor_reports`
--

CREATE TABLE `processor_reports` (
  `reportId` varchar(191) NOT NULL,
  `reportName` varchar(191) NOT NULL,
  `period` varchar(191) NOT NULL,
  `generatedBy` varchar(191) NOT NULL,
  `generatedAt` datetime(3) NOT NULL,
  `reportUrl` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `processor_settlements`
--

CREATE TABLE `processor_settlements` (
  `settlementId` varchar(191) NOT NULL,
  `processorId` varchar(191) NOT NULL,
  `processorName` varchar(191) NOT NULL,
  `currency` varchar(191) NOT NULL,
  `availableBalance` int(11) NOT NULL,
  `pendingBalance` int(11) NOT NULL,
  `totalSettled` int(11) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `regulatory_filings`
--

CREATE TABLE `regulatory_filings` (
  `filingId` varchar(191) NOT NULL,
  `filingType` varchar(191) NOT NULL,
  `filingPeriod` varchar(191) NOT NULL,
  `filedDate` datetime(3) NOT NULL,
  `status` varchar(191) NOT NULL,
  `submittedBy` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `reports`
--

CREATE TABLE `reports` (
  `reportId` varchar(191) NOT NULL,
  `reportType` varchar(191) NOT NULL,
  `generatedBy` varchar(191) NOT NULL,
  `fileUrl` varchar(191) NOT NULL,
  `fileSize` varchar(191) NOT NULL,
  `dateRange` varchar(191) NOT NULL,
  `generatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `report_audit_logs`
--

CREATE TABLE `report_audit_logs` (
  `auditId` varchar(191) NOT NULL,
  `reportId` varchar(191) NOT NULL,
  `action` varchar(191) NOT NULL,
  `adminId` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `report_exports`
--

CREATE TABLE `report_exports` (
  `exportId` varchar(191) NOT NULL,
  `reportId` varchar(191) NOT NULL,
  `format` varchar(191) NOT NULL,
  `exportedBy` varchar(191) NOT NULL,
  `exportedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `report_jobs`
--

CREATE TABLE `report_jobs` (
  `jobId` varchar(191) NOT NULL,
  `reportId` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `startedAt` datetime(3) NOT NULL,
  `completedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `revenues`
--

CREATE TABLE `revenues` (
  `revenueId` varchar(191) NOT NULL,
  `processingVolume` int(11) NOT NULL,
  `gatewayFeeRevenue` int(11) NOT NULL,
  `subscriptionRevenue` int(11) NOT NULL,
  `pendingSettlements` int(11) NOT NULL,
  `totalRevenue` int(11) NOT NULL,
  `month` varchar(191) NOT NULL,
  `year` int(11) NOT NULL,
  `generatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `revenue_wallet`
--

CREATE TABLE `revenue_wallet` (
  `walletId` varchar(191) NOT NULL,
  `totalRevenuePool` int(11) NOT NULL,
  `monthlyRevenue` int(11) NOT NULL,
  `averageDailyRevenue` int(11) NOT NULL,
  `totalWithdrawn` int(11) NOT NULL,
  `revenueSources` int(11) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `revenue_withdrawals`
--

CREATE TABLE `revenue_withdrawals` (
  `withdrawalId` varchar(191) NOT NULL,
  `amount` int(11) NOT NULL,
  `destination` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `initiatedBy` varchar(191) NOT NULL,
  `withdrawalDate` datetime(3) NOT NULL,
  `completedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `risk_entities`
--

CREATE TABLE `risk_entities` (
  `entityId` varchar(191) NOT NULL,
  `entityName` varchar(191) NOT NULL,
  `riskType` varchar(191) NOT NULL,
  `transactionCount` int(11) NOT NULL,
  `riskScore` int(11) NOT NULL,
  `trend` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `risk_incidents`
--

CREATE TABLE `risk_incidents` (
  `incidentId` varchar(191) NOT NULL,
  `entityId` varchar(191) NOT NULL,
  `incidentType` varchar(191) NOT NULL,
  `severity` varchar(191) NOT NULL,
  `riskScore` int(11) NOT NULL,
  `status` varchar(191) NOT NULL,
  `assignedTo` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `risk_rules`
--

CREATE TABLE `risk_rules` (
  `ruleId` varchar(191) NOT NULL,
  `thresholdScore` int(11) NOT NULL,
  `actionType` varchar(191) NOT NULL,
  `enabled` tinyint(1) NOT NULL,
  `updatedBy` varchar(191) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `roleId` varchar(191) NOT NULL,
  `roleName` varchar(191) NOT NULL,
  `description` varchar(191) NOT NULL,
  `riskProfile` varchar(191) NOT NULL,
  `permissions` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`permissions`)),
  `status` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `role_assignments`
--

CREATE TABLE `role_assignments` (
  `assignmentId` varchar(191) NOT NULL,
  `userId` varchar(191) NOT NULL,
  `roleId` varchar(191) NOT NULL,
  `assignedBy` varchar(191) NOT NULL,
  `assignedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `role_permissions`
--

CREATE TABLE `role_permissions` (
  `permissionId` varchar(191) NOT NULL,
  `moduleName` varchar(191) NOT NULL,
  `accessType` varchar(191) NOT NULL,
  `roleId` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `security_events`
--

CREATE TABLE `security_events` (
  `eventId` varchar(191) NOT NULL,
  `severity` varchar(191) NOT NULL,
  `eventType` varchar(191) NOT NULL,
  `sourceIp` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `security_settings`
--

CREATE TABLE `security_settings` (
  `securityId` varchar(191) NOT NULL,
  `force2FA` tinyint(1) NOT NULL,
  `strictIPWhitelisting` tinyint(1) NOT NULL,
  `allowedIPs` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`allowedIPs`)),
  `updatedBy` varchar(191) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `settlements`
--

CREATE TABLE `settlements` (
  `settlementId` varchar(191) NOT NULL,
  `merchantId` varchar(191) NOT NULL,
  `merchantName` varchar(191) NOT NULL,
  `amount` int(11) NOT NULL,
  `currency` varchar(191) NOT NULL,
  `settlementMethod` varchar(191) NOT NULL,
  `settlementType` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `transactionHash` varchar(191) NOT NULL,
  `bankReference` varchar(191) NOT NULL,
  `initiatedAt` datetime(3) NOT NULL,
  `completedAt` datetime(3) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `settlement_batches`
--

CREATE TABLE `settlement_batches` (
  `batchId` varchar(191) NOT NULL,
  `processorId` varchar(191) NOT NULL,
  `amount` int(11) NOT NULL,
  `destinationAccount` varchar(191) NOT NULL,
  `settlementMethod` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `initiatedBy` varchar(191) NOT NULL,
  `completedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ssl_certificates`
--

CREATE TABLE `ssl_certificates` (
  `sslId` varchar(191) NOT NULL,
  `domain` varchar(191) NOT NULL,
  `provider` varchar(191) NOT NULL,
  `issuedAt` datetime(3) NOT NULL,
  `expiresAt` datetime(3) NOT NULL,
  `status` varchar(191) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `subscription_plans`
--

CREATE TABLE `subscription_plans` (
  `planId` varchar(191) NOT NULL,
  `planName` varchar(191) NOT NULL,
  `themeColor` varchar(191) NOT NULL,
  `monthlyPrice` int(11) NOT NULL,
  `billingCycle` varchar(191) NOT NULL,
  `transactionFee` int(11) NOT NULL,
  `features` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL CHECK (json_valid(`features`)),
  `status` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `support_audit_logs`
--

CREATE TABLE `support_audit_logs` (
  `auditId` varchar(191) NOT NULL,
  `ticketId` varchar(191) NOT NULL,
  `action` varchar(191) NOT NULL,
  `performedBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `support_chats`
--

CREATE TABLE `support_chats` (
  `chatId` varchar(191) NOT NULL,
  `userId` varchar(191) NOT NULL,
  `agentId` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `startedAt` datetime(3) NOT NULL,
  `endedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `support_tickets`
--

CREATE TABLE `support_tickets` (
  `ticketId` varchar(191) NOT NULL,
  `merchantId` varchar(191) NOT NULL,
  `merchantName` varchar(191) NOT NULL,
  `subject` varchar(191) NOT NULL,
  `description` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `priority` varchar(191) NOT NULL,
  `assignedTo` varchar(191) NOT NULL,
  `lastUpdated` datetime(3) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ticket_messages`
--

CREATE TABLE `ticket_messages` (
  `messageId` varchar(191) NOT NULL,
  `ticketId` varchar(191) NOT NULL,
  `senderId` varchar(191) NOT NULL,
  `message` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `transactions`
--

CREATE TABLE `transactions` (
  `transactionId` varchar(191) NOT NULL,
  `merchantId` varchar(191) NOT NULL,
  `merchantName` varchar(191) NOT NULL,
  `customerName` varchar(191) NOT NULL,
  `customerEmail` varchar(191) NOT NULL,
  `amount` int(11) NOT NULL,
  `currency` varchar(191) NOT NULL,
  `processor` varchar(191) NOT NULL,
  `gatewayFee` int(11) NOT NULL,
  `transactionHash` varchar(191) NOT NULL,
  `walletAddress` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `paymentMethod` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_settings`
--

CREATE TABLE `user_settings` (
  `userId` varchar(191) NOT NULL,
  `username` varchar(191) NOT NULL,
  `email` varchar(191) NOT NULL,
  `isPrivateProfile` tinyint(1) NOT NULL,
  `is2FAEnabled` tinyint(1) NOT NULL,
  `theme` varchar(191) NOT NULL,
  `language` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `wallets`
--

CREATE TABLE `wallets` (
  `walletId` varchar(191) NOT NULL,
  `walletName` varchar(191) NOT NULL,
  `walletAddress` varchar(191) NOT NULL,
  `walletType` varchar(191) NOT NULL,
  `network` varchar(191) NOT NULL,
  `balanceUSD` int(11) NOT NULL,
  `balanceCrypto` int(11) NOT NULL,
  `assetSymbol` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `lastTransactionAt` datetime(3) NOT NULL,
  `createdAt` datetime(3) NOT NULL,
  `updatedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `webhook_deliveries`
--

CREATE TABLE `webhook_deliveries` (
  `deliveryId` varchar(191) NOT NULL,
  `endpointId` varchar(191) NOT NULL,
  `eventType` varchar(191) NOT NULL,
  `payload` varchar(191) NOT NULL,
  `responseCode` int(11) NOT NULL,
  `responseMessage` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `deliveredAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `webhook_endpoints`
--

CREATE TABLE `webhook_endpoints` (
  `endpointId` varchar(191) NOT NULL,
  `endpointUrl` varchar(191) NOT NULL,
  `eventType` varchar(191) NOT NULL,
  `secretKey` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `createdBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `webhook_logs`
--

CREATE TABLE `webhook_logs` (
  `webhookId` varchar(191) NOT NULL,
  `processorName` varchar(191) NOT NULL,
  `eventType` varchar(191) NOT NULL,
  `payload` varchar(191) NOT NULL,
  `status` varchar(191) NOT NULL,
  `receivedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `white_label_audit_logs`
--

CREATE TABLE `white_label_audit_logs` (
  `auditId` varchar(191) NOT NULL,
  `requestId` varchar(191) NOT NULL,
  `action` varchar(191) NOT NULL,
  `performedBy` varchar(191) NOT NULL,
  `createdAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `white_label_requests`
--

CREATE TABLE `white_label_requests` (
  `requestId` varchar(191) NOT NULL,
  `merchantId` varchar(191) NOT NULL,
  `merchantName` varchar(191) NOT NULL,
  `requestedDomain` varchar(191) NOT NULL,
  `sslStatus` varchar(191) NOT NULL,
  `approvalStatus` varchar(191) NOT NULL,
  `notes` varchar(191) NOT NULL,
  `requestedAt` datetime(3) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `alert_settings`
--
ALTER TABLE `alert_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `aml_alerts`
--
ALTER TABLE `aml_alerts`
  ADD PRIMARY KEY (`alertId`);

--
-- Indexes for table `aml_investigations`
--
ALTER TABLE `aml_investigations`
  ADD PRIMARY KEY (`investigationId`);

--
-- Indexes for table `api_audit_logs`
--
ALTER TABLE `api_audit_logs`
  ADD PRIMARY KEY (`auditId`);

--
-- Indexes for table `api_keys`
--
ALTER TABLE `api_keys`
  ADD PRIMARY KEY (`keyId`);

--
-- Indexes for table `api_usage_logs`
--
ALTER TABLE `api_usage_logs`
  ADD PRIMARY KEY (`logId`);

--
-- Indexes for table `audit_exports`
--
ALTER TABLE `audit_exports`
  ADD PRIMARY KEY (`exportId`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`auditId`);

--
-- Indexes for table `auto_settlement_rules`
--
ALTER TABLE `auto_settlement_rules`
  ADD PRIMARY KEY (`ruleId`);

--
-- Indexes for table `blocked_entities`
--
ALTER TABLE `blocked_entities`
  ADD PRIMARY KEY (`blockId`);

--
-- Indexes for table `block_policy_history`
--
ALTER TABLE `block_policy_history`
  ADD PRIMARY KEY (`policyId`);

--
-- Indexes for table `broadcast_notifications`
--
ALTER TABLE `broadcast_notifications`
  ADD PRIMARY KEY (`broadcastId`);

--
-- Indexes for table `case_notes`
--
ALTER TABLE `case_notes`
  ADD PRIMARY KEY (`noteId`);

--
-- Indexes for table `case_timeline`
--
ALTER TABLE `case_timeline`
  ADD PRIMARY KEY (`timelineId`);

--
-- Indexes for table `compliance_metrics`
--
ALTER TABLE `compliance_metrics`
  ADD PRIMARY KEY (`metricId`);

--
-- Indexes for table `compliance_reports`
--
ALTER TABLE `compliance_reports`
  ADD PRIMARY KEY (`reportId`);

--
-- Indexes for table `compliance_timeline_events`
--
ALTER TABLE `compliance_timeline_events`
  ADD PRIMARY KEY (`eventId`);

--
-- Indexes for table `connected_accounts`
--
ALTER TABLE `connected_accounts`
  ADD PRIMARY KEY (`connectionId`);

--
-- Indexes for table `countries`
--
ALTER TABLE `countries`
  ADD PRIMARY KEY (`countryId`);

--
-- Indexes for table `country_audit_logs`
--
ALTER TABLE `country_audit_logs`
  ADD PRIMARY KEY (`logId`);

--
-- Indexes for table `country_compliance`
--
ALTER TABLE `country_compliance`
  ADD PRIMARY KEY (`complianceId`);

--
-- Indexes for table `currencies`
--
ALTER TABLE `currencies`
  ADD PRIMARY KEY (`assetId`);

--
-- Indexes for table `currency_audit_logs`
--
ALTER TABLE `currency_audit_logs`
  ADD PRIMARY KEY (`logId`);

--
-- Indexes for table `dashboard_metrics`
--
ALTER TABLE `dashboard_metrics`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `entity_reviews`
--
ALTER TABLE `entity_reviews`
  ADD PRIMARY KEY (`reviewId`);

--
-- Indexes for table `event_filters`
--
ALTER TABLE `event_filters`
  ADD PRIMARY KEY (`filterId`);

--
-- Indexes for table `failover_events`
--
ALTER TABLE `failover_events`
  ADD PRIMARY KEY (`eventId`);

--
-- Indexes for table `failover_triggers`
--
ALTER TABLE `failover_triggers`
  ADD PRIMARY KEY (`triggerId`);

--
-- Indexes for table `faq_articles`
--
ALTER TABLE `faq_articles`
  ADD PRIMARY KEY (`faqId`);

--
-- Indexes for table `fee_configurations`
--
ALTER TABLE `fee_configurations`
  ADD PRIMARY KEY (`configId`);

--
-- Indexes for table `fee_rules`
--
ALTER TABLE `fee_rules`
  ADD PRIMARY KEY (`ruleId`);

--
-- Indexes for table `flagged_entities`
--
ALTER TABLE `flagged_entities`
  ADD PRIMARY KEY (`flagId`);

--
-- Indexes for table `fraud_alerts`
--
ALTER TABLE `fraud_alerts`
  ADD PRIMARY KEY (`alertId`);

--
-- Indexes for table `fraud_investigations`
--
ALTER TABLE `fraud_investigations`
  ADD PRIMARY KEY (`investigationId`);

--
-- Indexes for table `fx_rate_history`
--
ALTER TABLE `fx_rate_history`
  ADD PRIMARY KEY (`rateId`);

--
-- Indexes for table `gateway_fees`
--
ALTER TABLE `gateway_fees`
  ADD PRIMARY KEY (`feeId`);

--
-- Indexes for table `geo_routing_rules`
--
ALTER TABLE `geo_routing_rules`
  ADD PRIMARY KEY (`ruleId`);

--
-- Indexes for table `investigation_cases`
--
ALTER TABLE `investigation_cases`
  ADD PRIMARY KEY (`caseId`);

--
-- Indexes for table `kyc_documents`
--
ALTER TABLE `kyc_documents`
  ADD PRIMARY KEY (`documentId`);

--
-- Indexes for table `kyc_reviews`
--
ALTER TABLE `kyc_reviews`
  ADD PRIMARY KEY (`reviewId`);

--
-- Indexes for table `kyc_submissions`
--
ALTER TABLE `kyc_submissions`
  ADD PRIMARY KEY (`kycId`);

--
-- Indexes for table `markup_rules`
--
ALTER TABLE `markup_rules`
  ADD PRIMARY KEY (`ruleId`);

--
-- Indexes for table `merchants`
--
ALTER TABLE `merchants`
  ADD PRIMARY KEY (`merchantId`);

--
-- Indexes for table `merchant_fee_rules`
--
ALTER TABLE `merchant_fee_rules`
  ADD PRIMARY KEY (`ruleId`);

--
-- Indexes for table `merchant_subscriptions`
--
ALTER TABLE `merchant_subscriptions`
  ADD PRIMARY KEY (`subscriptionId`);

--
-- Indexes for table `monthly_revenue_history`
--
ALTER TABLE `monthly_revenue_history`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `notification_audit_logs`
--
ALTER TABLE `notification_audit_logs`
  ADD PRIMARY KEY (`auditId`);

--
-- Indexes for table `notification_deliveries`
--
ALTER TABLE `notification_deliveries`
  ADD PRIMARY KEY (`deliveryId`);

--
-- Indexes for table `notification_preferences`
--
ALTER TABLE `notification_preferences`
  ADD PRIMARY KEY (`userId`);

--
-- Indexes for table `platform_settings`
--
ALTER TABLE `platform_settings`
  ADD PRIMARY KEY (`settingId`);

--
-- Indexes for table `processor_dashboard`
--
ALTER TABLE `processor_dashboard`
  ADD PRIMARY KEY (`dashboardId`);

--
-- Indexes for table `processor_fees`
--
ALTER TABLE `processor_fees`
  ADD PRIMARY KEY (`processorId`);

--
-- Indexes for table `processor_logs`
--
ALTER TABLE `processor_logs`
  ADD PRIMARY KEY (`logId`);

--
-- Indexes for table `processor_metrics`
--
ALTER TABLE `processor_metrics`
  ADD PRIMARY KEY (`metricId`);

--
-- Indexes for table `processor_monitors`
--
ALTER TABLE `processor_monitors`
  ADD PRIMARY KEY (`monitorId`);

--
-- Indexes for table `processor_reports`
--
ALTER TABLE `processor_reports`
  ADD PRIMARY KEY (`reportId`);

--
-- Indexes for table `processor_settlements`
--
ALTER TABLE `processor_settlements`
  ADD PRIMARY KEY (`settlementId`);

--
-- Indexes for table `regulatory_filings`
--
ALTER TABLE `regulatory_filings`
  ADD PRIMARY KEY (`filingId`);

--
-- Indexes for table `reports`
--
ALTER TABLE `reports`
  ADD PRIMARY KEY (`reportId`);

--
-- Indexes for table `report_audit_logs`
--
ALTER TABLE `report_audit_logs`
  ADD PRIMARY KEY (`auditId`);

--
-- Indexes for table `report_exports`
--
ALTER TABLE `report_exports`
  ADD PRIMARY KEY (`exportId`);

--
-- Indexes for table `report_jobs`
--
ALTER TABLE `report_jobs`
  ADD PRIMARY KEY (`jobId`);

--
-- Indexes for table `revenues`
--
ALTER TABLE `revenues`
  ADD PRIMARY KEY (`revenueId`);

--
-- Indexes for table `revenue_wallet`
--
ALTER TABLE `revenue_wallet`
  ADD PRIMARY KEY (`walletId`);

--
-- Indexes for table `revenue_withdrawals`
--
ALTER TABLE `revenue_withdrawals`
  ADD PRIMARY KEY (`withdrawalId`);

--
-- Indexes for table `risk_entities`
--
ALTER TABLE `risk_entities`
  ADD PRIMARY KEY (`entityId`);

--
-- Indexes for table `risk_incidents`
--
ALTER TABLE `risk_incidents`
  ADD PRIMARY KEY (`incidentId`);

--
-- Indexes for table `risk_rules`
--
ALTER TABLE `risk_rules`
  ADD PRIMARY KEY (`ruleId`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`roleId`);

--
-- Indexes for table `role_assignments`
--
ALTER TABLE `role_assignments`
  ADD PRIMARY KEY (`assignmentId`);

--
-- Indexes for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD PRIMARY KEY (`permissionId`);

--
-- Indexes for table `security_events`
--
ALTER TABLE `security_events`
  ADD PRIMARY KEY (`eventId`);

--
-- Indexes for table `security_settings`
--
ALTER TABLE `security_settings`
  ADD PRIMARY KEY (`securityId`);

--
-- Indexes for table `settlements`
--
ALTER TABLE `settlements`
  ADD PRIMARY KEY (`settlementId`);

--
-- Indexes for table `settlement_batches`
--
ALTER TABLE `settlement_batches`
  ADD PRIMARY KEY (`batchId`);

--
-- Indexes for table `ssl_certificates`
--
ALTER TABLE `ssl_certificates`
  ADD PRIMARY KEY (`sslId`);

--
-- Indexes for table `subscription_plans`
--
ALTER TABLE `subscription_plans`
  ADD PRIMARY KEY (`planId`);

--
-- Indexes for table `support_audit_logs`
--
ALTER TABLE `support_audit_logs`
  ADD PRIMARY KEY (`auditId`);

--
-- Indexes for table `support_chats`
--
ALTER TABLE `support_chats`
  ADD PRIMARY KEY (`chatId`);

--
-- Indexes for table `support_tickets`
--
ALTER TABLE `support_tickets`
  ADD PRIMARY KEY (`ticketId`);

--
-- Indexes for table `ticket_messages`
--
ALTER TABLE `ticket_messages`
  ADD PRIMARY KEY (`messageId`);

--
-- Indexes for table `transactions`
--
ALTER TABLE `transactions`
  ADD PRIMARY KEY (`transactionId`);

--
-- Indexes for table `user_settings`
--
ALTER TABLE `user_settings`
  ADD PRIMARY KEY (`userId`);

--
-- Indexes for table `wallets`
--
ALTER TABLE `wallets`
  ADD PRIMARY KEY (`walletId`);

--
-- Indexes for table `webhook_deliveries`
--
ALTER TABLE `webhook_deliveries`
  ADD PRIMARY KEY (`deliveryId`);

--
-- Indexes for table `webhook_endpoints`
--
ALTER TABLE `webhook_endpoints`
  ADD PRIMARY KEY (`endpointId`);

--
-- Indexes for table `webhook_logs`
--
ALTER TABLE `webhook_logs`
  ADD PRIMARY KEY (`webhookId`);

--
-- Indexes for table `white_label_audit_logs`
--
ALTER TABLE `white_label_audit_logs`
  ADD PRIMARY KEY (`auditId`);

--
-- Indexes for table `white_label_requests`
--
ALTER TABLE `white_label_requests`
  ADD PRIMARY KEY (`requestId`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
