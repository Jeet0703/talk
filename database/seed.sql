-- ============================================================================
-- METRALENS (SIH26034) - Seed Data
-- ============================================================================

USE metralens_db;

-- Roles
INSERT IGNORE INTO roles (id, name, description) VALUES
  (1, 'ADMIN', 'System administrator managing rules, categories, users, and analytics'),
  (2, 'INSPECTOR', 'Legal Metrology inspector conducting scans, verification, and reporting'),
  (3, 'CONSUMER', 'Consumer user scanning products for declaration and ingredient clarity');

-- Product Categories
INSERT IGNORE INTO product_categories (name, description, active) VALUES
  ('Packaged Food', 'Pre-packaged food and snack commodities', TRUE),
  ('Beverages', 'Bottled water, juices, and packaged drinks', TRUE),
  ('Cosmetics & Personal Care', 'Soaps, creams, shampoos, and personal hygiene packs', TRUE),
  ('Household & Electronics', 'Pre-packaged household goods and consumer appliances', TRUE),
  ('Imported Packaged Goods', 'Imported pre-packaged retail commodities', TRUE);

-- Configurable Legal Metrology (Packaged Commodities) Rules, 2011 Starter Rules
-- Administrators can modify, deactivate, or add rules via /admin/rules.
INSERT IGNORE INTO compliance_rules
  (rule_code, title, legal_provision_reference, product_category, required_field, validation_condition, error_message, effective_date, active)
VALUES
  ('LM-2011-R6-NAME', 'Common or Generic Name of Commodity', 'Rule 6(1)(b), LM (Packaged Commodities) Rules, 2011', 'ALL', 'productName', 'NOT_EMPTY', 'Common or generic name of the commodity must be declared clearly on the package.', '2011-04-01', TRUE),
  ('LM-2011-R6-MFR', 'Name and Address of Manufacturer / Packer', 'Rule 6(1)(a), LM (Packaged Commodities) Rules, 2011', 'ALL', 'manufacturerName', 'NOT_EMPTY', 'Complete name and address of the manufacturer or packer is mandatory.', '2011-04-01', TRUE),
  ('LM-2011-R6-ADDR', 'Manufacturer / Packer Complete Address', 'Rule 6(1)(a), LM (Packaged Commodities) Rules, 2011', 'ALL', 'manufacturerAddress', 'NOT_EMPTY', 'Registered address of the manufacturer, packer, or importer must be present.', '2011-04-01', TRUE),
  ('LM-2011-R6-QTY', 'Net Quantity in Standard Metric Units', 'Rule 6(1)(c), LM (Packaged Commodities) Rules, 2011', 'ALL', 'netQuantity', 'NET_QTY_FORMAT', 'Net quantity must be declared in standard metric units (g, kg, ml, l, or units).', '2011-04-01', TRUE),
  ('LM-2011-R6-MRP', 'Maximum Retail Price (Inclusive of All Taxes)', 'Rule 6(1)(e), LM (Packaged Commodities) Rules, 2011', 'ALL', 'mrp', 'MRP_FORMAT', 'Retail sale price must be stated as MRP inclusive of all taxes in INR/Rs./₹.', '2011-04-01', TRUE),
  ('LM-2011-R6-DATE', 'Month and Year of Manufacture or Packing', 'Rule 6(1)(d), LM (Packaged Commodities) Rules, 2011', 'ALL', 'manufacturingDate', 'DATE_FORMAT', 'Month and year of manufacture, packing, or import must be clearly declared.', '2011-04-01', TRUE),
  ('LM-2011-R6-CARE', 'Consumer Care Contact Information', 'Rule 6(2), LM (Packaged Commodities) Rules, 2011', 'ALL', 'consumerCareInfo', 'CONSUMER_CARE_CONTACT', 'Consumer care name, address, telephone number, or email must be declared.', '2011-04-01', TRUE),
  ('LM-2011-R6-IMPORT', 'Importer Details & Country of Origin (Imported Goods)', 'Rule 6(1)(a) & 6(1)(aa), LM (Packaged Commodities) Rules, 2011', 'Imported Packaged Goods', 'importerDetails', 'IMPORT_REQUIRED', 'Imported packages must declare importer name/address and country of origin.', '2018-01-01', TRUE);

-- Sample Products for Demonstration
INSERT IGNORE INTO products (id, product_name, brand_name, category_id, sku_or_barcode, imported_product)
SELECT 1, 'Classic Masala Oats 500g', 'HarvestCare', id, '8901491101837', FALSE
FROM product_categories WHERE name = 'Packaged Food' LIMIT 1;

INSERT IGNORE INTO products (id, product_name, brand_name, category_id, sku_or_barcode, imported_product)
SELECT 2, 'Natural Spring Mineral Water 1L', 'AquaPure', id, '8902080012345', FALSE
FROM product_categories WHERE name = 'Beverages' LIMIT 1;

INSERT IGNORE INTO products (id, product_name, brand_name, category_id, sku_or_barcode, imported_product)
SELECT 3, 'Imported Cocoa Hazelnut Spread 350g', 'EuroTreat', id, '8000500037560', TRUE
FROM product_categories WHERE name = 'Imported Packaged Goods' LIMIT 1;
