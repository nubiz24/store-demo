package com.gmj.store.config;

import com.gmj.store.entity.Category;
import com.gmj.store.entity.Product;
import com.gmj.store.entity.User;
import com.gmj.store.repository.CategoryRepository;
import com.gmj.store.repository.ProductRepository;
import com.gmj.store.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

/** Seeds a small demo catalogue on first boot (skipped when data already exists). */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final ProductRepository products;
    private final CategoryRepository categories;
    private final UserRepository users;

    public DataSeeder(ProductRepository products, CategoryRepository categories, UserRepository users) {
        this.products = products;
        this.categories = categories;
        this.users = users;
    }

    @Override
    public void run(String... args) {
        seedDemoAccount();

        if (products.count() > 0) {
            log.info("Catalogue already seeded: {} products", products.count());
            return;
        }

        Category phone = categories.save(new Category("Điện thoại", "smartphone"));
        Category laptop = categories.save(new Category("Laptop", "laptop"));
        Category audio = categories.save(new Category("Tai nghe", "headphones"));
        Category watch = categories.save(new Category("Đồng hồ", "watch"));
        Category accessory = categories.save(new Category("Phụ kiện", "plug"));

        List<Product> seeds = new ArrayList<>();
        seeds.add(p("iPhone 15 Pro Max 256GB", "Titan tự nhiên, chip A17 Pro",
                "Ngôn ngữ thiết kế titan cao cấp, khung titan cấp 5 bền nhẹ. Camera chính 48MP hỗ trợ chụp đêm, zoom quang 5x và quay video ProRes. Chip A17 Pro xử lý các tựa game AAA mượt mà, pin dùng cả ngày.",
                34990000, 25, phone, "HOT", 4.9, "iphone-15-pro"));
        seeds.add(p("Samsung Galaxy S24 Ultra", "Galaxy AI, bút S Pen",
                "Màn hình Dynamic AMOLED 2X 6.8 inch chống lóa, khung titanium. Galaxy AI hỗ trợ dịch thuật trực tiếp cuộc gọi, tìm kiếm khoanh tròn. Camera 200MP chi tiết cực cao.",
                28990000, 30, phone, "NEW", 4.8, "galaxy-s24-ultra"));
        seeds.add(p("Xiaomi Redmi Note 13 Pro", "Camera 200MP, sạc 67W",
                "Cấu hình tốt trong phân khúc: màn hình AMOLED 120Hz, camera 200MP có chống rung OIS, pin 5100mAh sạc nhanh 67W chỉ 45 phút đầy pin.",
                7490000, 60, phone, null, 4.5, "redmi-note-13"));
        seeds.add(p("MacBook Air 13 M3 8/256", "Mỏng nhẹ, im lặng tuyệt đối",
                "Chip M3 mạnh mẽ nhưng không quạt, pin tới 18 giờ. Màn hình Liquid Retina 13.6 inch, bàn phím Magic Keyboard có đèn nền, 2 cổng Thunderbolt.",
                26490000, 15, laptop, "HOT", 4.9, "macbook-air-m3"));
        seeds.add(p("Dell Inspiron 15 5530", "Core i5-1335U, màn 15.6 FHD",
                "Laptop văn phòng cân bằng tốt giữa hiệu năng và giá: i5 thế hệ 13, RAM 8GB nâng cấp được, SSD 512GB, cổng đầy đủ cho công việc hằng ngày.",
                15990000, 20, laptop, null, 4.3, "dell-inspiron-15"));
        seeds.add(p("ASUS ROG Strix G16", "i7-13650H + RTX 4060",
                "Máy chơi game/gọi đồ họa: RTX 4060 8GB, màn 16 inch QHD 165Hz, hệ thống tản nhiệt kim loại lỏng giúp giữ hiệu năng ổn định khi chơi lâu.",
                32990000, 10, laptop, "SALE", 4.7, "rog-strix-g16"));
        seeds.add(p("AirPods Pro 2 USB-C", "Chống ồn chủ động, chip H2",
                "Chống ồn chủ động gấp 2 lần thế hệ trước, chế độ xuyên âm tự nhiên, âm thanh không gian theo dõi chuyển động đầu. Pin 6 giờ, hộp sạc 30 giờ.",
                6490000, 40, audio, "HOT", 4.8, "airpods-pro-2"));
        seeds.add(p("Sony WH-1000XM5", "Headphone chống ồn đầu bảng",
                "Khử ồn 8 micro, âm Hi-Res, dialog rõ ràng. êm ái với đệm tai mới, gập gọn, pin 30 giờ và sạc nhanh 3 phút nghe 3 giờ.",
                8990000, 18, audio, null, 4.9, "sony-wh1000xm5"));
        seeds.add(p("Earbuds GMJ Basic TWS", "Giá tốt cho nhu cầu hằng ngày",
                "Tai nghe true wireless gọn nhẹ, chống ồn_calls, độ trễ thấp khi chơi game, hộp sạc bỏ túi, pin 5 giờ mỗi lần nghe.",
                890000, 120, audio, "SALE", 4.1, "gmj-earbuds"));
        seeds.add(p("Apple Watch Series 9 45mm", "Theo dõi sức khỏe toàn diện",
                "Cảm biến SpO2, ECG, đo nhiệt độ, theo dõi giấc ngủ và chu kỳ. Màn hình Always-On sáng 2000 nit, tính năng chạm hai lần (Double Tap).",
                11990000, 22, watch, "NEW", 4.7, "apple-watch-s9"));
        seeds.add(p("Galaxy Watch6 Classic", "Viền xoay vật lý",
                "Thiết kế cổ điển với viền xoay, pin 2 ngày, đo phân tích ngủ chuyên sâu và theo dõi hơn 90 bài tập.",
                8490000, 16, watch, null, 4.5, "galaxy-watch6"));
        seeds.add(p("Sạc nhanh Gan 65W 3 cổng", "Sạc cùng lúc laptop + điện thoại",
                "Công nghệ Gan gọn nhẹ, 2 cổng USB-C + 1 USB-A, tự nhận diện công suất, bảo vệ chống quá nhiệt.",
                790000, 90, accessory, null, 4.4, "gan-charger-65w"));
        seeds.add(p("Ốp iPhone 15 Pro MagSafe", "Chống sốc, siêu nhẹ",
                "Lớp phủ chống bẩn, chuẩn Military Grade, nam châm MagSafe chắc chắn, ôm sát nút bấm.",
                350000, 150, accessory, "SALE", 4.2, "magsafe-case"));
        seeds.add(p("Giá đỡ laptop nhôm", "Tản nhiệt, chỉnh 6 mức",
                "Hợp kim nhôm nguyên khối, gấp gọn, nâng màn hình ngang tầm mắt giúp đỡ mỏi cổ khi làm việc lâu.",
                450000, 70, accessory, null, 4.6, "laptop-stand"));

        products.saveAll(seeds);
        log.info("Seeded demo catalogue: {} categories, {} products", categories.count(), products.count());
    }

    /** Tài khoản demo để đăng nhập nhanh trên Expo Go (trùng value prefilled của man hinh Login). */
    private void seedDemoAccount() {
        String email = "demo@shopgmj.com";
        if (users.findByEmailIgnoreCase(email).isPresent()) {
            return;
        }
        User demo = new User();
        demo.setFullName("Khách Demo");
        demo.setEmail(email);
        demo.setPasswordHash(new BCryptPasswordEncoder().encode("123456"));
        users.save(demo);
        log.info("Seeded demo account: {} / 123456", email);
    }

    private Product p(String name, String subtitle, String desc, long price, int stock,
                      Category category, String badge, double rating, String imageSeed) {
        Product product = new Product();
        product.setName(name);
        product.setSubtitle(subtitle);
        product.setDescription(desc);
        product.setPrice(BigDecimal.valueOf(price));
        product.setStock(stock);
        product.setCategory(category);
        product.setBadge(badge);
        product.setRating(BigDecimal.valueOf(rating));
        product.setImageUrl("https://picsum.photos/seed/" + imageSeed + "/640/640");
        product.setActive(true);
        return product;
    }
}
