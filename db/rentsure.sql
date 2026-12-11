-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Linux (x86_64)
--
-- Host: localhost    Database: rentsure
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `rentsure`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `rentsure` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci */;

USE `rentsure`;

--
-- Table structure for table `contact_releases`
--

DROP TABLE IF EXISTS `contact_releases`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `contact_releases` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tenant_id` int(11) NOT NULL,
  `property_id` int(11) NOT NULL,
  `released_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `tenant_id` (`tenant_id`,`property_id`),
  KEY `property_id` (`property_id`),
  CONSTRAINT `contact_releases_ibfk_1` FOREIGN KEY (`tenant_id`) REFERENCES `users` (`id`),
  CONSTRAINT `contact_releases_ibfk_2` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `contact_releases`
--

LOCK TABLES `contact_releases` WRITE;
/*!40000 ALTER TABLE `contact_releases` DISABLE KEYS */;
INSERT INTO `contact_releases` VALUES (1,6,1,'2026-12-11 05:22:33'),(2,6,4,'2026-12-11 05:22:34'),(3,5,2,'2026-12-11 05:22:34'),(4,5,4,'2026-12-11 08:24:19'),(5,5,5,'2026-12-11 08:57:12'),(6,5,3,'2026-12-11 08:58:57');
/*!40000 ALTER TABLE `contact_releases` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `properties`
--

DROP TABLE IF EXISTS `properties`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `properties` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `owner_id` int(11) NOT NULL,
  `title` varchar(150) NOT NULL,
  `location` varchar(80) NOT NULL,
  `price` int(10) unsigned NOT NULL,
  `bedrooms` tinyint(3) unsigned NOT NULL,
  `features` varchar(255) NOT NULL DEFAULT '',
  `description` text NOT NULL,
  `photo` varchar(100) DEFAULT NULL,
  `status` enum('available','removed') NOT NULL DEFAULT 'available',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `owner_id` (`owner_id`),
  KEY `location` (`location`),
  KEY `price` (`price`),
  CONSTRAINT `properties_ibfk_1` FOREIGN KEY (`owner_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `properties`
--

LOCK TABLES `properties` WRITE;
/*!40000 ALTER TABLE `properties` DISABLE KEYS */;
INSERT INTO `properties` VALUES (1,2,'Two-bedroom apartment in Milimani','Milimani',18000,2,'Water, Parking, Security','A bright second-floor apartment in a quiet, leafy part of Milimani, ten minutes from the town centre. The sitting room opens to a balcony, the kitchen has fitted cabinets and both bedrooms take a double bed.\n\nThe compound is walled with a manned gate and parking for each house. Water is available daily, with a storage tank for dry days. It suits a couple, a small family or two colleagues sharing.','home-1.jpg','available','2026-12-11 05:22:33'),(2,2,'Bedsitter near Tom Mboya estate','Tom Mboya',6500,0,'Water, Prepaid electricity','A self-contained bedsitter with its own bathroom and a small cooking corner, in a lively estate close to shops and matatu stages. The room gets good morning light and has a tiled floor and a built-in shelf.\n\nElectricity is on a prepaid meter, so you pay only for what you use. Ideal for a student or someone starting a first job in town.','home-2.jpg','available','2026-12-11 05:22:33'),(3,2,'One-bedroom house in Mamboleo','Mamboleoz',9000,1,'Water, Compound','A one-bedroom bungalow with its own fenced compound in Mamboleo. There is space to dry clothes, keep a small garden and let children play in sight of the door.\r\n\r\nThe house has a separate kitchen, an indoor bathroom and a water tank. The road is reached on foot in a few minutes.','home-3.jpg','available','2026-12-11 05:22:33'),(4,3,'Three-bedroom maisonette in Riat Hills','Riat Hills',35000,3,'Parking, Security, Balcony, Water','A three-bedroom maisonette on the slopes of Riat Hills, with views towards Lake Victoria. The living area is downstairs, the bedrooms upstairs, and the main bedroom has its own balcony.\n\nThere is covered parking, perimeter security and a steady water supply. It suits a family that wants space and quiet outside the busy centre.','home-4.jpg','available','2026-12-11 05:22:33'),(5,3,'Single room in Nyalenda','Nyalenda',3500,0,'Shared water','An affordable single room in a tidy row of rooms in Nyalenda, with a lockable door, a window and electricity. A shared water point and washing area serve the compound.\n\nShops, a market and public transport are close by. Good for anyone keeping monthly costs low.','home-5.jpg','available','2026-12-11 05:22:33'),(6,3,'Two-bedroom flat in Lolwe','Lolwe',14000,2,'Water, Wi-Fi, Security','A modern two-bedroom flat in a low-rise block in Lolwe. The open sitting and dining area leads to a fitted kitchen, and large windows keep the rooms cool and bright.\n\nThe building has a security gate, Wi-Fi ready cabling and a reliable water supply. Close to schools and the main road.','home-6.jpg','available','2026-12-11 05:22:33');
/*!40000 ALTER TABLE `properties` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `ratings`
--

DROP TABLE IF EXISTS `ratings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `ratings` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `rater_id` int(11) NOT NULL,
  `ratee_id` int(11) NOT NULL,
  `stars` tinyint(4) NOT NULL CHECK (`stars` between 1 and 5),
  `comment` varchar(500) NOT NULL DEFAULT '',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `rater_id` (`rater_id`,`ratee_id`),
  KEY `ratee_id` (`ratee_id`),
  CONSTRAINT `ratings_ibfk_1` FOREIGN KEY (`rater_id`) REFERENCES `users` (`id`),
  CONSTRAINT `ratings_ibfk_2` FOREIGN KEY (`ratee_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `ratings`
--

LOCK TABLES `ratings` WRITE;
/*!40000 ALTER TABLE `ratings` DISABLE KEYS */;
INSERT INTO `ratings` VALUES (1,6,2,5,'The house matched the listing.','2026-12-11 05:22:33'),(2,6,3,4,'The agent showed me exactly the house in the pictures and explained the costs before I travelled.','2026-12-11 05:22:34'),(3,5,2,5,'I got the number, called, and viewed the same day. No viewing fee was asked.','2026-12-11 05:22:35');
/*!40000 ALTER TABLE `ratings` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reports`
--

DROP TABLE IF EXISTS `reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `reports` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `reporter_id` int(11) NOT NULL,
  `property_id` int(11) NOT NULL,
  `reason` varchar(500) NOT NULL,
  `status` enum('open','resolved','dismissed') NOT NULL DEFAULT 'open',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `reporter_id` (`reporter_id`),
  KEY `property_id` (`property_id`),
  CONSTRAINT `reports_ibfk_1` FOREIGN KEY (`reporter_id`) REFERENCES `users` (`id`),
  CONSTRAINT `reports_ibfk_2` FOREIGN KEY (`property_id`) REFERENCES `properties` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reports`
--

LOCK TABLES `reports` WRITE;
/*!40000 ALTER TABLE `reports` DISABLE KEYS */;
/*!40000 ALTER TABLE `reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `users` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `password_hash` varchar(100) NOT NULL,
  `role` enum('tenant','landlord','agent','admin') NOT NULL,
  `status` enum('active','suspended') NOT NULL DEFAULT 'active',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
INSERT INTO `users` VALUES (1,'System Administrator','admin@rentsure.test','0700000000','$2b$10$t0lVGNa/q9gR12N9De3iXObELkMPgTwe75xwbPdLgdbhj7DiKc7Ba','admin','active','2026-12-11 05:22:31'),(2,'Mary Achieng','landlord@rentsure.test','0700000101','$2b$10$t0lVGNa/q9gR12N9De3iXObELkMPgTwe75xwbPdLgdbhj7DiKc7Ba','landlord','active','2026-12-11 05:22:31'),(3,'Kevin Otieno Properties','agent@rentsure.test','0700000102','$2b$10$t0lVGNa/q9gR12N9De3iXObELkMPgTwe75xwbPdLgdbhj7DiKc7Ba','agent','active','2026-12-11 05:22:31'),(4,'Peter Ouma','pending@rentsure.test','0700000103','$2b$10$t0lVGNa/q9gR12N9De3iXObELkMPgTwe75xwbPdLgdbhj7DiKc7Ba','landlord','active','2026-12-11 05:22:31'),(5,'Brian Omondi','tenant@rentsure.test','0700000201','$2b$10$t0lVGNa/q9gR12N9De3iXObELkMPgTwe75xwbPdLgdbhj7DiKc7Ba','tenant','active','2026-12-11 05:22:31'),(6,'Faith Adhiambo','tenant2@rentsure.test','0700000202','$2b$10$t0lVGNa/q9gR12N9De3iXObELkMPgTwe75xwbPdLgdbhj7DiKc7Ba','tenant','active','2026-12-11 05:22:31');
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `verifications`
--

DROP TABLE IF EXISTS `verifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `verifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `user_id` int(11) NOT NULL,
  `id_file` varchar(100) NOT NULL,
  `authority_file` varchar(100) NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `note` varchar(255) DEFAULT NULL,
  `reviewed_by` int(11) DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `reviewed_by` (`reviewed_by`),
  CONSTRAINT `verifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `verifications_ibfk_2` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `verifications`
--

LOCK TABLES `verifications` WRITE;
/*!40000 ALTER TABLE `verifications` DISABLE KEYS */;
INSERT INTO `verifications` VALUES (1,2,'id-2.svg','auth-2.svg','approved',NULL,1,'2026-12-11 08:22:32','2026-12-11 05:22:32'),(2,3,'id-3.svg','auth-3.svg','approved',NULL,1,'2026-12-11 08:22:32','2026-12-11 05:22:32'),(3,4,'id-4.svg','auth-4.svg','approved',NULL,1,'2026-12-11 11:21:18','2026-12-11 05:22:32');
/*!40000 ALTER TABLE `verifications` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-11 12:17:06
