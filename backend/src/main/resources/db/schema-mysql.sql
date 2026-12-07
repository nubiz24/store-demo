-- =====================================================================
-- GMJ Store - MySQL 8 schema (tham khảo)
-- Bình thường không cần chạy tay: Spring Boot (profile mysql) tự tạo bảng
-- qua JPA ddl-auto=update và DataSeeder tự nạp dữ liệu mẫu.
-- Dùng file này khi anh muốn provisioning DB thủ công.
-- =====================================================================

CREATE DATABASE IF NOT EXISTS gmj_store
    CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gmj_store;

CREATE TABLE IF NOT EXISTS app_user (
    id            BIGINT       NOT NULL AUTO_INCREMENT,
    full_name     VARCHAR(120) NOT NULL,
    email         VARCHAR(160) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    created_at    DATETIME(6)  NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_app_user_email (email)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS category (
    id   BIGINT      NOT NULL AUTO_INCREMENT,
    name VARCHAR(80) NOT NULL,
    icon VARCHAR(40) NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_category_name (name)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS product (
    id          BIGINT        NOT NULL AUTO_INCREMENT,
    name        VARCHAR(160)  NOT NULL,
    subtitle    VARCHAR(40)   NULL,
    description VARCHAR(2000) NULL,
    price       DECIMAL(12, 0) NOT NULL,
    stock       INT           NOT NULL DEFAULT 0,
    image_url   VARCHAR(400)  NULL,
    badge       VARCHAR(40)   NULL,
    rating      DECIMAL(3, 2) NULL,
    category_id BIGINT        NOT NULL,
    active      BIT(1)        NOT NULL,
    PRIMARY KEY (id),
    KEY idx_product_category (category_id),
    KEY idx_product_name (name),
    CONSTRAINT fk_product_category FOREIGN KEY (category_id) REFERENCES category (id)
) ENGINE = InnoDB;

CREATE TABLE IF NOT EXISTS cart_item (
    id         BIGINT NOT NULL AUTO_INCREMENT,
    user_id    BIGINT NOT NULL,
    product_id BIGINT NOT NULL,
    quantity   INT    NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_cart_user_product (user_id, product_id),
    KEY idx_cart_user (user_id),
    CONSTRAINT fk_cart_user FOREIGN KEY (user_id) REFERENCES app_user (id) ON DELETE CASCADE,
    CONSTRAINT fk_cart_product FOREIGN KEY (product_id) REFERENCES product (id) ON DELETE CASCADE
) ENGINE = InnoDB;
