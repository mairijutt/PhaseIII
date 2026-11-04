import JSZip from 'jszip';
import { InstallmentFile, CashFile } from '../types';

export const generateMySQLDump = (installmentFiles: InstallmentFile[], cashFiles: CashFile[]): string => {
  let sql = `-- =====================================================================
-- PAKESTATE HOUSING SOCIETY FILE MANAGEMENT SYSTEM
-- MySQL Database Dump for Hostinger Deployment (phpMyAdmin compatible)
-- Generated: ${new Date().toISOString()}
-- Target MySQL Version: 8.0+ / MariaDB 10.4+
-- =====================================================================

SET FOREIGN_KEY_CHECKS = 0;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

-- --------------------------------------------------------
-- Table structure for \`users\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`users\`;
CREATE TABLE \`users\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`email\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`password\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`role\` enum('super_admin','officer','viewer') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'officer',
  \`remember_token\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`users_email_unique\` (\`email\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`users\` (\`id\`, \`name\`, \`email\`, \`password\`, \`role\`) VALUES
(1, 'Society Admin', 'admin@pakestate.pk', '$2y$12$e/a62YwF9L4C3tO6aZzZ9ex71jY8V6H8K5d7M6w9x6U0M5yQ8L.mK', 'super_admin');

-- --------------------------------------------------------
-- Table structure for \`installment_files\`
-- Categories: 'Wapda', 'Mapco', 'Govt', 'General Public'
-- Plot Sizes: 'A20', 'B10', 'C7', 'D5'
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`installment_files\`;
CREATE TABLE \`installment_files\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`file_no\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`membership_no\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`category\` enum('Wapda','Mapco','Govt','General Public') COLLATE utf8mb4_unicode_ci NOT NULL,
  \`size\` enum('A20','B10','C7','D5') COLLATE utf8mb4_unicode_ci NOT NULL,
  \`booking_date\` date NOT NULL,
  \`total_price\` decimal(14,2) NOT NULL DEFAULT '0.00',
  \`down_payment\` decimal(14,2) NOT NULL DEFAULT '0.00',
  \`installment_count\` int(11) NOT NULL DEFAULT '8',
  \`installment_frequency\` enum('Monthly','Quarterly','Bi-Annual') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Quarterly',
  \`status\` enum('Active','Complete','Transferred','Cancelled','Blocked') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  \`notes\` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`owner_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`father_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`cnic\` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`alt_phone\` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`email\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`address\` text COLLATE utf8mb4_unicode_ci NOT NULL,
  \`city\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Multan',
  \`nominee_name\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`nominee_relation\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`nominee_cnic\` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`installment_files_file_no_unique\` (\`file_no\`),
  KEY \`idx_category\` (\`category\`),
  KEY \`idx_size\` (\`size\`),
  KEY \`idx_cnic\` (\`cnic\`),
  KEY \`idx_status\` (\`status\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for \`cash_files\`
-- Sites: 'Khanewal Road', 'Mattital Road', 'Bosan Road'
-- Mozajat: Mauza Bosan, Mauza Durana Langana, Mauza Mattital, etc.
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`cash_files\`;
CREATE TABLE \`cash_files\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`file_no\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`site\` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`mozajat\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`khasra_no\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`khatoni_no\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`khewat_no\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`size_description\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`marlas\` decimal(8,2) NOT NULL DEFAULT '0.00',
  \`dimensions\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`booking_date\` date NOT NULL,
  \`total_cash_price\` decimal(14,2) NOT NULL DEFAULT '0.00',
  \`token_or_bayana_paid\` decimal(14,2) NOT NULL DEFAULT '0.00',
  \`remaining_cash_payable\` decimal(14,2) NOT NULL DEFAULT '0.00',
  \`payment_clearance_date\` date DEFAULT NULL,
  \`payment_method\` enum('Cash','Bank Pay Order','Cross Cheque','Wire Transfer') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Bank Pay Order',
  \`bank_reference\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`receipt_no\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`registry_intiqal_status\` enum('Pending','In Process','Registered / Intiqal Complete','Fard Issued') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pending',
  \`possession_status\` enum('Open File','Demarcated','Possession Handed Over') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Open File',
  \`status\` enum('Active','Complete','Transferred','Cancelled','Blocked') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  \`notes\` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`owner_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`father_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`cnic\` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`alt_phone\` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`email\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`address\` text COLLATE utf8mb4_unicode_ci NOT NULL,
  \`city\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Multan',
  \`nominee_name\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`nominee_relation\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`nominee_cnic\` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`cash_files_file_no_unique\` (\`file_no\`),
  KEY \`idx_site\` (\`site\`),
  KEY \`idx_mozajat\` (\`mozajat\`),
  KEY \`idx_cash_cnic\` (\`cnic\`),
  KEY \`idx_cash_status\` (\`status\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for \`installments\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`installments\`;
CREATE TABLE \`installments\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`installment_file_id\` bigint(20) UNSIGNED NOT NULL,
  \`installment_no\` int(11) NOT NULL,
  \`title\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`due_date\` date NOT NULL,
  \`amount_due\` decimal(14,2) NOT NULL DEFAULT '0.00',
  \`amount_paid\` decimal(14,2) NOT NULL DEFAULT '0.00',
  \`paid_date\` date DEFAULT NULL,
  \`payment_method\` enum('Cash','Bank Pay Order','Online Transfer','Cheque') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`bank_name\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`receipt_no\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`transaction_ref\` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`status\` enum('Pending','Paid','Partial','Overdue') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Pending',
  \`surcharge\` decimal(10,2) NOT NULL DEFAULT '0.00',
  \`remarks\` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`fk_installment_file\` (\`installment_file_id\`),
  CONSTRAINT \`fk_installment_file_id\` FOREIGN KEY (\`installment_file_id\`) REFERENCES \`installment_files\` (\`id\`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for \`file_transfers\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`file_transfers\`;
CREATE TABLE \`file_transfers\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`file_type\` enum('Installment','Cash') COLLATE utf8mb4_unicode_ci NOT NULL,
  \`file_id\` bigint(20) UNSIGNED NOT NULL,
  \`transfer_no\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`transfer_date\` date NOT NULL,
  \`prev_owner_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`prev_owner_cnic\` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`prev_owner_phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`new_owner_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`new_owner_cnic\` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`new_owner_phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`new_owner_address\` text COLLATE utf8mb4_unicode_ci NOT NULL,
  \`transfer_fee\` decimal(12,2) NOT NULL DEFAULT '0.00',
  \`affidavit_no\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`transfer_officer\` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`status\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Completed',
  \`remarks\` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`file_transfers_transfer_no_unique\` (\`transfer_no\`),
  KEY \`idx_transfer_file\` (\`file_type\`, \`file_id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for \`officer_accounts\` (6 Desks)
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`officer_accounts\`;
CREATE TABLE \`officer_accounts\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`account_key\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`account_number\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`counter_name\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`officer_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`officer_designation\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`email\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`room_no\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`status\` enum('Active','On Leave','Busy') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Active',
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`officer_accounts_key_unique\` (\`account_key\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO \`officer_accounts\` (\`account_key\`, \`account_number\`, \`counter_name\`, \`officer_name\`, \`officer_designation\`, \`phone\`, \`email\`, \`room_no\`) VALUES
('account1', 'Account 1', 'Counter A - Desk 1', 'Engr. Tariq Mehmood', 'Senior Transfer Officer (WAPDA Quota)', '0300-6391824', 'tariq.mehmood@wechs.pk', 'Room 101'),
('account2', 'Account 2', 'Counter B - Desk 2', 'Rana Naveed Akhtar', 'Transfer Officer (MEPCO Quota)', '0300-8630194', 'naveed.rana@wechs.pk', 'Room 102'),
('account3', 'Account 3', 'Counter C - Desk 3', 'Malik Jahangir Awan', 'Transfer Officer (Govt & General Public)', '0301-7891234', 'jahangir.awan@wechs.pk', 'Room 103'),
('account4', 'Account 4', 'Counter D - Desk 4', 'Syed Nadeem Abbas Shah', 'Assistant Director Transfers (Cash Files)', '0302-7319482', 'nadeem.shah@wechs.pk', 'Room 104'),
('account5', 'Account 5', 'Counter E - Desk 5', 'Khurram Shehzad Khan', 'Verification & Biometric Officer', '0300-9638102', 'khurram.khan@wechs.pk', 'Room 105'),
('account6', 'Account 6', 'Counter F - Desk 6', 'Haji Abdul Ghafoor Qureshi', 'Legal Mutation & Registry Attache', '0300-7301928', 'aghafoor@wechs.pk', 'Room 106');

-- --------------------------------------------------------
-- Table structure for \`transfer_appointments\` (WECHS Multan Phase III Slots)
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`transfer_appointments\`;
CREATE TABLE \`transfer_appointments\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`token_number\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`slot_date\` date NOT NULL,
  \`slot_time\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`account_id\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`account_name\` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`officer_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`buyer_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`buyer_phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`seller_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`seller_phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`file_category_hint\` enum('Installment','Cash') DEFAULT 'Installment',
  \`file_no_hint\` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`status\` enum('Scheduled','Arrived / In Counter','Completed','Cancelled') NOT NULL DEFAULT 'Scheduled',
  \`sms_notification_sent\` tinyint(1) NOT NULL DEFAULT '1',
  \`sms_sent_at\` timestamp NULL DEFAULT NULL,
  \`notes\` text COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`appointments_token_unique\` (\`token_number\`),
  KEY \`idx_slot_date\` (\`slot_date\`),
  KEY \`idx_account\` (\`account_id\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for \`transfer_applications\` (Official Transfer Deed Form)
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`transfer_applications\`;
CREATE TABLE \`transfer_applications\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`application_no\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`token_number\` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  \`account_id\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`counter_name\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`transfer_officer_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`application_date\` date NOT NULL,
  \`file_category_type\` enum('Installment','Cash') NOT NULL,
  \`installment_category\` enum('Wapda','Mapco','Govt','General Public') DEFAULT NULL,
  \`installment_plot_size\` enum('A20','B10','C7','D5') DEFAULT NULL,
  \`installment_file_no\` varchar(100) DEFAULT NULL,
  \`cash_site\` varchar(150) DEFAULT NULL,
  \`cash_mozajat\` varchar(255) DEFAULT NULL,
  \`cash_file_no\` varchar(100) DEFAULT NULL,
  \`seller_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`seller_father_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`seller_cnic\` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`seller_address\` text COLLATE utf8mb4_unicode_ci NOT NULL,
  \`seller_phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`transfer_fee_amount\` decimal(12,2) NOT NULL DEFAULT '0.00',
  \`transfer_fee_voucher_no\` varchar(100) NOT NULL,
  \`buyer_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`buyer_father_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`buyer_cnic\` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`buyer_address\` text COLLATE utf8mb4_unicode_ci NOT NULL,
  \`buyer_phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`buyer_nominee_name\` varchar(255) DEFAULT NULL,
  \`buyer_nominee_relation\` varchar(100) DEFAULT NULL,
  \`buyer_nominee_cnic\` varchar(30) DEFAULT NULL,
  \`biometric_thumb_seller\` tinyint(1) NOT NULL DEFAULT '1',
  \`biometric_thumb_buyer\` tinyint(1) NOT NULL DEFAULT '1',
  \`status\` enum('In Progress','Completed','Pending Verification') NOT NULL DEFAULT 'In Progress',
  \`created_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  \`updated_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  UNIQUE KEY \`transfer_app_no_unique\` (\`application_no\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------
-- Table structure for \`sms_logs\`
-- --------------------------------------------------------
DROP TABLE IF EXISTS \`sms_logs\`;
CREATE TABLE \`sms_logs\` (
  \`id\` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  \`recipient_type\` enum('Buyer','Seller') NOT NULL,
  \`recipient_name\` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`recipient_phone\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`message\` text COLLATE utf8mb4_unicode_ci NOT NULL,
  \`status\` varchar(50) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Delivered',
  \`gateway\` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  \`sent_at\` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (\`id\`),
  KEY \`idx_sms_phone\` (\`recipient_phone\`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

`;

  // Insert Installment Files
  if (installmentFiles.length > 0) {
    sql += `\n-- --------------------------------------------------------\n-- Dumping data for table \`installment_files\`\n-- --------------------------------------------------------\n`;
    installmentFiles.forEach((file, index) => {
      const id = index + 1;
      const owner = file.currentOwner;
      const escape = (val: string | undefined | null) => (val ? `'${val.replace(/'/g, "''")}'` : 'NULL');
      sql += `INSERT INTO \`installment_files\` (\`id\`, \`file_no\`, \`membership_no\`, \`category\`, \`size\`, \`booking_date\`, \`total_price\`, \`down_payment\`, \`installment_count\`, \`installment_frequency\`, \`status\`, \`notes\`, \`owner_name\`, \`father_name\`, \`cnic\`, \`phone\`, \`alt_phone\`, \`email\`, \`address\`, \`city\`, \`nominee_name\`, \`nominee_relation\`, \`nominee_cnic\`) VALUES (${id}, ${escape(file.fileNo)}, ${escape(file.membershipNo)}, '${file.category}', '${file.size}', '${file.bookingDate}', ${file.totalPrice}, ${file.downPayment}, ${file.installmentCount}, '${file.installmentFrequency}', '${file.status}', ${escape(file.notes)}, ${escape(owner.fullName)}, ${escape(owner.fatherOrHusbandName)}, ${escape(owner.cnic)}, ${escape(owner.phone)}, ${escape(owner.altPhone)}, ${escape(owner.email)}, ${escape(owner.address)}, ${escape(owner.city)}, ${escape(owner.nomineeName)}, ${escape(owner.nomineeRelation)}, ${escape(owner.nomineeCnic)});\n`;

      // Insert Installments
      if (file.installments && file.installments.length > 0) {
        file.installments.forEach((inst) => {
          sql += `INSERT INTO \`installments\` (\`installment_file_id\`, \`installment_no\`, \`title\`, \`due_date\`, \`amount_due\`, \`amount_paid\`, \`paid_date\`, \`payment_method\`, \`bank_name\`, \`receipt_no\`, \`transaction_ref\`, \`status\`, \`surcharge\`, \`remarks\`) VALUES (${id}, ${inst.installmentNo}, ${escape(inst.title)}, '${inst.dueDate}', ${inst.amountDue}, ${inst.amountPaid || 0}, ${inst.paidDate ? `'${inst.paidDate}'` : 'NULL'}, ${inst.paymentMethod ? `'${inst.paymentMethod}'` : 'NULL'}, ${escape(inst.bankName)}, ${escape(inst.receiptNo)}, ${escape(inst.transactionRef)}, '${inst.status}', ${inst.surcharge || 0}, ${escape(inst.remarks)});\n`;
        });
      }
    });
  }

  // Insert Cash Files
  if (cashFiles.length > 0) {
    sql += `\n-- --------------------------------------------------------\n-- Dumping data for table \`cash_files\`\n-- --------------------------------------------------------\n`;
    cashFiles.forEach((file, index) => {
      const id = index + 1;
      const owner = file.currentOwner;
      const escape = (val: string | undefined | null) => (val ? `'${val.replace(/'/g, "''")}'` : 'NULL');
      sql += `INSERT INTO \`cash_files\` (\`id\`, \`file_no\`, \`site\`, \`mozajat\`, \`khasra_no\`, \`khatoni_no\`, \`khewat_no\`, \`size_description\`, \`marlas\`, \`dimensions\`, \`booking_date\`, \`total_cash_price\`, \`token_or_bayana_paid\`, \`remaining_cash_payable\`, \`payment_clearance_date\`, \`payment_method\`, \`bank_reference\`, \`receipt_no\`, \`registry_intiqal_status\`, \`possession_status\`, \`status\`, \`notes\`, \`owner_name\`, \`father_name\`, \`cnic\`, \`phone\`, \`alt_phone\`, \`email\`, \`address\`, \`city\`, \`nominee_name\`, \`nominee_relation\`, \`nominee_cnic\`) VALUES (${id}, ${escape(file.fileNo)}, ${escape(file.site)}, ${escape(file.mozajat)}, ${escape(file.khasraNo)}, ${escape(file.khatoniNo)}, ${escape(file.khewatNo)}, ${escape(file.sizeDescription)}, ${file.marlas}, ${escape(file.dimensions)}, '${file.bookingDate}', ${file.totalCashPrice}, ${file.tokenOrBayanaPaid}, ${file.remainingCashPayable}, ${file.paymentClearanceDate ? `'${file.paymentClearanceDate}'` : 'NULL'}, '${file.paymentMethod}', ${escape(file.bankReference)}, ${escape(file.receiptNo)}, '${file.registryIntiqalStatus}', '${file.possessionStatus}', '${file.status}', ${escape(file.notes)}, ${escape(owner.fullName)}, ${escape(owner.fatherOrHusbandName)}, ${escape(owner.cnic)}, ${escape(owner.phone)}, ${escape(owner.altPhone)}, ${escape(owner.email)}, ${escape(owner.address)}, ${escape(owner.city)}, ${escape(owner.nomineeName)}, ${escape(owner.nomineeRelation)}, ${escape(owner.nomineeCnic)});\n`;
    });
  }

  sql += `\nSET FOREIGN_KEY_CHECKS = 1;\nCOMMIT;\n`;
  return sql;
};

export const getLaravelCodeFiles = (installmentFiles: InstallmentFile[], cashFiles: CashFile[]) => {
  return {
    'database/migrations/2026_01_01_000001_create_installment_files_table.php': `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('installment_files', function (Blueprint $table) {
            $table->id();
            $table->string('file_no')->unique();
            $table->string('membership_no')->nullable();
            $table->enum('category', ['Wapda', 'Mapco', 'Govt', 'General Public']);
            $table->enum('size', ['A20', 'B10', 'C7', 'D5']);
            $table->date('booking_date');
            $table->decimal('total_price', 14, 2);
            $table->decimal('down_payment', 14, 2);
            $table->integer('installment_count')->default(8);
            $table->enum('installment_frequency', ['Monthly', 'Quarterly', 'Bi-Annual'])->default('Quarterly');
            $table->enum('status', ['Active', 'Complete', 'Transferred', 'Cancelled', 'Blocked'])->default('Active');
            $table->text('notes')->nullable();

            // Owner Details
            $table->string('owner_name');
            $table->string('father_name');
            $table->string('cnic', 30)->index();
            $table->string('phone', 50);
            $table->string('alt_phone', 50)->nullable();
            $table->string('email')->nullable();
            $table->text('address');
            $table->string('city')->default('Multan');
            $table->string('nominee_name')->nullable();
            $table->string('nominee_relation')->nullable();
            $table->string('nominee_cnic', 30)->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('installment_files');
    }
};`,

    'database/migrations/2026_01_01_000002_create_cash_files_table.php': `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('cash_files', function (Blueprint $table) {
            $table->id();
            $table->string('file_no')->unique();
            $table->string('site'); // Khanewal Road, Mattital Road, Bosan Road
            $table->string('mozajat'); // Mauza Bosan, Mauza Durana Langana, etc.
            $table->string('khasra_no')->nullable();
            $table->string('khatoni_no')->nullable();
            $table->string('khewat_no')->nullable();
            $table->string('size_description');
            $table->decimal('marlas', 8, 2);
            $table->string('dimensions')->nullable();
            $table->date('booking_date');
            $table->decimal('total_cash_price', 14, 2);
            $table->decimal('token_or_bayana_paid', 14, 2);
            $table->decimal('remaining_cash_payable', 14, 2);
            $table->date('payment_clearance_date')->nullable();
            $table->enum('payment_method', ['Cash', 'Bank Pay Order', 'Cross Cheque', 'Wire Transfer'])->default('Bank Pay Order');
            $table->string('bank_reference')->nullable();
            $table->string('receipt_no');
            $table->enum('registry_intiqal_status', ['Pending', 'In Process', 'Registered / Intiqal Complete', 'Fard Issued'])->default('Pending');
            $table->enum('possession_status', ['Open File', 'Demarcated', 'Possession Handed Over'])->default('Open File');
            $table->enum('status', ['Active', 'Complete', 'Transferred', 'Cancelled', 'Blocked'])->default('Active');
            $table->text('notes')->nullable();

            // Owner Details
            $table->string('owner_name');
            $table->string('father_name');
            $table->string('cnic', 30)->index();
            $table->string('phone', 50);
            $table->string('alt_phone', 50)->nullable();
            $table->string('email')->nullable();
            $table->text('address');
            $table->string('city')->default('Multan');
            $table->string('nominee_name')->nullable();
            $table->string('nominee_relation')->nullable();
            $table->string('nominee_cnic', 30)->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('cash_files');
    }
};`,

    'database/migrations/2026_01_01_000003_create_installments_table.php': `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('installments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('installment_file_id')->constrained()->cascadeOnDelete();
            $table->integer('installment_no');
            $table->string('title');
            $table->date('due_date');
            $table->decimal('amount_due', 14, 2);
            $table->decimal('amount_paid', 14, 2)->default(0);
            $table->date('paid_date')->nullable();
            $table->enum('payment_method', ['Cash', 'Bank Pay Order', 'Online Transfer', 'Cheque'])->nullable();
            $table->string('bank_name')->nullable();
            $table->string('receipt_no')->nullable();
            $table->string('transaction_ref')->nullable();
            $table->enum('status', ['Pending', 'Paid', 'Partial', 'Overdue'])->default('Pending');
            $table->decimal('surcharge', 10, 2)->default(0);
            $table->text('remarks')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('installments');
    }
};`,

    'database/migrations/2026_01_01_000004_create_file_transfers_table.php': `<?php

use Illuminate\\Database\\Migrations\\Migration;
use Illuminate\\Database\\Schema\\Blueprint;
use Illuminate\\Support\\Facades\\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('file_transfers', function (Blueprint $table) {
            $table->id();
            $table->enum('file_type', ['Installment', 'Cash']);
            $table->unsignedBigInteger('file_id');
            $table->string('transfer_no')->unique();
            $table->date('transfer_date');
            
            // Previous Owner
            $table->string('prev_owner_name');
            $table->string('prev_owner_cnic', 30);
            $table->string('prev_owner_phone', 50);

            // New Owner
            $table->string('new_owner_name');
            $table->string('new_owner_cnic', 30);
            $table->string('new_owner_phone', 50);
            $table->text('new_owner_address');

            $table->decimal('transfer_fee', 12, 2)->default(0);
            $table->string('affidavit_no');
            $table->string('transfer_officer');
            $table->string('status')->default('Completed');
            $table->text('remarks')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('file_transfers');
    }
};`,

    'app/Models/InstallmentFile.php': `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\HasMany;

class InstallmentFile extends Model
{
    use HasFactory;

    protected $fillable = [
        'file_no',
        'membership_no',
        'category',
        'size',
        'booking_date',
        'total_price',
        'down_payment',
        'installment_count',
        'installment_frequency',
        'status',
        'notes',
        'owner_name',
        'father_name',
        'cnic',
        'phone',
        'alt_phone',
        'email',
        'address',
        'city',
        'nominee_name',
        'nominee_relation',
        'nominee_cnic',
    ];

    protected $casts = [
        'booking_date' => 'date',
        'total_price' => 'decimal:2',
        'down_payment' => 'decimal:2',
    ];

    public function installments(): HasMany
    {
        return $this->hasMany(Installment::class)->orderBy('installment_no');
    }

    public function transfers(): HasMany
    {
        return $this->hasMany(FileTransfer::class, 'file_id')
                    ->where('file_type', 'Installment')
                    ->latest();
    }

    // Scopes for Categories: Wapda, Mapco, Govt, General Public
    public function scopeWapda($query)
    {
        return $query->where('category', 'Wapda');
    }

    public function scopeMapco($query)
    {
        return $query->where('category', 'Mapco');
    }

    public function scopeGovt($query)
    {
        return $query->where('category', 'Govt');
    }

    public function scopeGeneralPublic($query)
    {
        return $query->where('category', 'General Public');
    }

    // Scopes for Plot Sizes: A20, B10, C7, D5
    public function scopeSize($query, $size)
    {
        return $query->where('size', $size);
    }

    public function getTotalPaidAttribute(): float
    {
        return (float) $this->installments()->sum('amount_paid');
    }

    public function getRemainingBalanceAttribute(): float
    {
        return max(0, (float) $this->total_price - $this->total_paid);
    }
}`,

    'app/Models/CashFile.php': `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\HasMany;

class CashFile extends Model
{
    use HasFactory;

    protected $fillable = [
        'file_no',
        'site',
        'mozajat',
        'khasra_no',
        'khatoni_no',
        'khewat_no',
        'size_description',
        'marlas',
        'dimensions',
        'booking_date',
        'total_cash_price',
        'token_or_bayana_paid',
        'remaining_cash_payable',
        'payment_clearance_date',
        'payment_method',
        'bank_reference',
        'receipt_no',
        'registry_intiqal_status',
        'possession_status',
        'status',
        'notes',
        'owner_name',
        'father_name',
        'cnic',
        'phone',
        'alt_phone',
        'email',
        'address',
        'city',
        'nominee_name',
        'nominee_relation',
        'nominee_cnic',
    ];

    protected $casts = [
        'booking_date' => 'date',
        'payment_clearance_date' => 'date',
        'total_cash_price' => 'decimal:2',
        'token_or_bayana_paid' => 'decimal:2',
        'remaining_cash_payable' => 'decimal:2',
    ];

    public function transfers(): HasMany
    {
        return $this->hasMany(FileTransfer::class, 'file_id')
                    ->where('file_type', 'Cash')
                    ->latest();
    }

    // Scopes for Sites: Khanewal Road, Mattital Road, Bosan Road
    public function scopeSite($query, $site)
    {
        return $query->where('site', $site);
    }

    public function scopeMozajat($query, $mauza)
    {
        return $query->where('mozajat', 'LIKE', "%{$mauza}%");
    }
}`,

    'app/Models/Installment.php': `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;
use Illuminate\\Database\\Eloquent\\Relations\\BelongsTo;

class Installment extends Model
{
    use HasFactory;

    protected $fillable = [
        'installment_file_id',
        'installment_no',
        'title',
        'due_date',
        'amount_due',
        'amount_paid',
        'paid_date',
        'payment_method',
        'bank_name',
        'receipt_no',
        'transaction_ref',
        'status',
        'surcharge',
        'remarks',
    ];

    protected $casts = [
        'due_date' => 'date',
        'paid_date' => 'date',
        'amount_due' => 'decimal:2',
        'amount_paid' => 'decimal:2',
        'surcharge' => 'decimal:2',
    ];

    public function installmentFile(): BelongsTo
    {
        return $this->belongsTo(InstallmentFile::class);
    }
}`,

    'app/Models/FileTransfer.php': `<?php

namespace App\\Models;

use Illuminate\\Database\\Eloquent\\Factories\\HasFactory;
use Illuminate\\Database\\Eloquent\\Model;

class FileTransfer extends Model
{
    use HasFactory;

    protected $fillable = [
        'file_type',
        'file_id',
        'transfer_no',
        'transfer_date',
        'prev_owner_name',
        'prev_owner_cnic',
        'prev_owner_phone',
        'new_owner_name',
        'new_owner_cnic',
        'new_owner_phone',
        'new_owner_address',
        'transfer_fee',
        'affidavit_no',
        'transfer_officer',
        'status',
        'remarks',
    ];

    protected $casts = [
        'transfer_date' => 'date',
        'transfer_fee' => 'decimal:2',
    ];
}`,

    'app/Http/Controllers/InstallmentFileController.php': `<?php

namespace App\\Http\\Controllers;

use App\\Models\\InstallmentFile;
use App\\Models\\Installment;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;

class InstallmentFileController extends Controller
{
    public function index(Request $request)
    {
        $query = InstallmentFile::with('installments');

        if ($request->filled('category')) {
            $query->where('category', $request->category);
        }

        if ($request->filled('size')) {
            $query->where('size', $request->size);
        }

        if ($request->filled('status')) {
            $query->where('status', $request->status);
        }

        if ($request->filled('search')) {
            $term = $request->search;
            $query->where(function($q) use ($term) {
                $q->where('file_no', 'LIKE', "%{$term}%")
                  ->orWhere('membership_no', 'LIKE', "%{$term}%")
                  ->orWhere('owner_name', 'LIKE', "%{$term}%")
                  ->orWhere('cnic', 'LIKE', "%{$term}%");
            });
        }

        return response()->json($query->latest()->paginate(25));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'file_no' => 'required|string|unique:installment_files,file_no',
            'membership_no' => 'nullable|string',
            'category' => 'required|in:Wapda,Mapco,Govt,General Public',
            'size' => 'required|in:A20,B10,C7,D5',
            'booking_date' => 'required|date',
            'total_price' => 'required|numeric|min:0',
            'down_payment' => 'required|numeric|min:0',
            'installment_count' => 'required|integer|min:1',
            'installment_frequency' => 'required|in:Monthly,Quarterly,Bi-Annual',
            'owner_name' => 'required|string',
            'father_name' => 'required|string',
            'cnic' => 'required|string',
            'phone' => 'required|string',
            'address' => 'required|string',
        ]);

        return DB::transaction(function () use ($request, $validated) {
            $file = InstallmentFile::create($request->all());

            // Generate initial installment schedule
            $count = (int) $request->installment_count;
            $remaining = (float) $request->total_price - (float) $request->down_payment;
            $perInst = $count > 0 ? round($remaining / $count, 2) : 0;

            // Down Payment record
            Installment::create([
                'installment_file_id' => $file->id,
                'installment_no' => 0,
                'title' => 'Down Payment',
                'due_date' => $request->booking_date,
                'amount_due' => $request->down_payment,
                'amount_paid' => $request->down_payment,
                'paid_date' => $request->booking_date,
                'status' => 'Paid',
            ]);

            // Installment entries
            $monthsToAdd = match($request->installment_frequency) {
                'Monthly' => 1,
                'Bi-Annual' => 6,
                default => 3, // Quarterly
            };

            $baseDate = \\Carbon\\Carbon::parse($request->booking_date);
            for ($i = 1; $i <= $count; $i++) {
                $dueDate = (clone $baseDate)->addMonths($monthsToAdd * $i);
                Installment::create([
                    'installment_file_id' => $file->id,
                    'installment_no' => $i,
                    'title' => $i === $count ? "{$i}th & Final Installment" : "{$i}th Installment",
                    'due_date' => $dueDate->format('Y-m-d'),
                    'amount_due' => $perInst,
                    'amount_paid' => 0,
                    'status' => 'Pending',
                ]);
            }

            return response()->json($file->load('installments'), 201);
        });
    }

    public function recordPayment(Request $request, $id, $installmentId)
    {
        $installment = Installment::where('installment_file_id', $id)->findOrFail($installmentId);

        $request->validate([
            'amount_paid' => 'required|numeric|min:1',
            'payment_method' => 'required|in:Cash,Bank Pay Order,Online Transfer,Cheque',
            'receipt_no' => 'required|string',
            'paid_date' => 'required|date',
        ]);

        $newPaid = (float) $installment->amount_paid + (float) $request->amount_paid;
        $isFull = $newPaid >= (float) $installment->amount_due;

        $installment->update([
            'amount_paid' => $newPaid,
            'paid_date' => $request->paid_date,
            'payment_method' => $request->payment_method,
            'bank_name' => $request->bank_name,
            'receipt_no' => $request->receipt_no,
            'transaction_ref' => $request->transaction_ref,
            'surcharge' => $request->surcharge ?? 0,
            'remarks' => $request->remarks,
            'status' => $isFull ? 'Paid' : 'Partial',
        ]);

        // Auto update file status if all paid
        $file = InstallmentFile::with('installments')->findOrFail($id);
        $allPaid = $file->installments->every(fn($i) => (float)$i->amount_paid >= (float)$i->amount_due);
        if ($allPaid) {
            $file->update(['status' => 'Complete']);
        }

        return response()->json($file);
    }
}`,

    'app/Http/Controllers/CashFileController.php': `<?php

namespace App\\Http\\Controllers;

use App\\Models\\CashFile;
use Illuminate\\Http\\Request;

class CashFileController extends Controller
{
    public function index(Request $request)
    {
        $query = CashFile::query();

        if ($request->filled('site')) {
            $query->where('site', $request->site);
        }

        if ($request->filled('mozajat')) {
            $query->where('mozajat', 'LIKE', "%{$request->mozajat}%");
        }

        if ($request->filled('search')) {
            $term = $request->search;
            $query->where(function($q) use ($term) {
                $q->where('file_no', 'LIKE', "%{$term}%")
                  ->orWhere('mozajat', 'LIKE', "%{$term}%")
                  ->orWhere('khasra_no', 'LIKE', "%{$term}%")
                  ->orWhere('owner_name', 'LIKE', "%{$term}%")
                  ->orWhere('cnic', 'LIKE', "%{$term}%");
            });
        }

        return response()->json($query->latest()->paginate(25));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'file_no' => 'required|string|unique:cash_files,file_no',
            'site' => 'required|string',
            'mozajat' => 'required|string',
            'total_cash_price' => 'required|numeric|min:0',
            'token_or_bayana_paid' => 'required|numeric|min:0',
            'owner_name' => 'required|string',
            'cnic' => 'required|string',
            'phone' => 'required|string',
            'receipt_no' => 'required|string',
        ]);

        $remaining = max(0, (float) $request->total_cash_price - (float) $request->token_or_bayana_paid);
        $data = $request->all();
        $data['remaining_cash_payable'] = $remaining;
        $data['status'] = $remaining == 0 ? 'Complete' : 'Active';

        $file = CashFile::create($data);
        return response()->json($file, 201);
    }
}`,

    'routes/api.php': `<?php

use Illuminate\\Support\\Facades\\Route;
use App\\Http\\Controllers\\InstallmentFileController;
use App\\Http\\Controllers\\CashFileController;

/*
|--------------------------------------------------------------------------
| PakEstate Real Estate API Routes
|--------------------------------------------------------------------------
| Handles Installment Files (Wapda, Mapco, Govt, General Public: A20, B10, C7, D5)
| and Cash Files (Khanewal Road, Mattital Road, Bosan Road Mozajat)
*/

Route::prefix('v1')->group(function () {
    // Installment Files API
    Route::apiResource('installment-files', InstallmentFileController::class);
    Route::post('installment-files/{id}/installments/{installmentId}/pay', [InstallmentFileController::class, 'recordPayment']);

    // Cash Files API
    Route::apiResource('cash-files', CashFileController::class);
});`,

    '.env.hostinger.example': `APP_NAME="PakEstate File Manager"
APP_ENV=production
APP_KEY=base64:GENERATE_VIA_PHP_ARTISAN_KEY_GENERATE
APP_DEBUG=false
APP_URL=https://your-domain.com

LOG_CHANNEL=stack
LOG_DEPRECATIONS_CHANNEL=null
LOG_LEVEL=debug

# Hostinger MySQL Database Settings
# In Hostinger hPanel -> Databases -> Management:
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=u123456789_pakestate
DB_USERNAME=u123456789_user
DB_PASSWORD=YourHostingerStrongPasswordHere

BROADCAST_DRIVER=log
CACHE_DRIVER=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=sync
SESSION_DRIVER=file
SESSION_LIFETIME=120`,

    'public_html/.htaccess': `<IfModule mod_rewrite.c>
    RewriteEngine On
    RewriteCond %{REQUEST_URI} !^/public/
    RewriteRule ^(.*)$ public/$1 [L]
</IfModule>`,

    'HOSTINGER_DEPLOYMENT_GUIDE.md': `# Hostinger Deployment Guide for PakEstate (Laravel + MySQL)

## 1. Create MySQL Database on Hostinger
1. Log into your **Hostinger hPanel**.
2. Go to **Databases** > **Management** (or **MySQL Databases**).
3. Create a new database:
   - Database Name: \`u123456789_pakestate\`
   - Username: \`u123456789_user\`
   - Password: Choose a secure password
4. Click **Create**.
5. Click **Enter phpMyAdmin** next to the newly created database.
6. Click the **Import** tab at the top and select \`pakestate_database_hostinger.sql\` included in this package. Click **Go** to import all tables and sample files.

## 2. Upload Laravel Project Files
### Option A: Via Hostinger File Manager (Simplest)
1. In hPanel, open **File Manager**.
2. Navigate to your root folder (\`/home/u123456789/\` or \`/domains/yourdomain.com/\`).
3. Upload the extracted Laravel files.
4. Set permissions of \`storage/\` and \`bootstrap/cache/\` to \`775\` (writeable).

### Option B: Hostinger Public HTML Structure
- Move the contents of Laravel's \`public/\` folder into Hostinger's \`public_html/\`.
- Edit \`public_html/index.php\`:
  \`\`\`php
  require __DIR__.'/../vendor/autoload.php';
  $app = require_once __DIR__.'/../bootstrap/app.php';
  \`\`\`

## 3. Configure .env Credentials
1. Rename \`.env.hostinger.example\` to \`.env\` in your project root.
2. Update the database section:
   \`\`\`env
   DB_CONNECTION=mysql
   DB_HOST=127.0.0.1
   DB_PORT=3306
   DB_DATABASE=u123456789_pakestate
   DB_USERNAME=u123456789_user
   DB_PASSWORD=YourPassword
   \`\`\`

## 4. Run Artisan Key & Migrations (via SSH)
In Hostinger hPanel > **Advanced** > **SSH Access**, run:
\`\`\`bash
cd public_html (or your project path)
php artisan key:generate
php artisan migrate --force
php artisan storage:link
\`\`\`

You're done! Your Real Estate File Management System is live on Hostinger!
`,
  };
};

export const downloadMySQLDump = (installmentFiles: InstallmentFile[], cashFiles: CashFile[]) => {
  const sql = generateMySQLDump(installmentFiles, cashFiles);
  const blob = new Blob([sql], { type: 'application/sql;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `pakestate_database_hostinger_${new Date().toISOString().split('T')[0]}.sql`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

export const downloadLaravelHostingerZip = async (installmentFiles: InstallmentFile[], cashFiles: CashFile[]) => {
  const zip = new JSZip();
  const files = getLaravelCodeFiles(installmentFiles, cashFiles);

  // Add SQL dump
  zip.file('database/pakestate_database_hostinger.sql', generateMySQLDump(installmentFiles, cashFiles));

  // Add Laravel code files
  Object.entries(files).forEach(([filepath, content]) => {
    zip.file(filepath, content);
  });

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `pakestate-laravel-hostinger-package.zip`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
