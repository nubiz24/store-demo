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
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

/** Seeds the sports catalogue and retires the previous demo products. */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final String CATALOG_IMAGE_ROOT = "/images/catalog/";
    private static final List<String> LEGACY_IMAGE_URLS = Stream.of(
                    "iphone-15-pro", "galaxy-s24-ultra", "redmi-note-13", "macbook-air-m3",
                    "dell-inspiron-15", "rog-strix-g16", "airpods-pro-2", "sony-wh1000xm5",
                    "gmj-earbuds", "apple-watch-s9", "galaxy-watch6", "gan-charger-65w",
                    "magsafe-case", "laptop-stand")
            .map(seed -> "https://picsum.photos/seed/" + seed + "/640/640")
            .toList();

    private final ProductRepository products;
    private final CategoryRepository categories;
    private final UserRepository users;

    public DataSeeder(ProductRepository products, CategoryRepository categories, UserRepository users) {
        this.products = products;
        this.categories = categories;
        this.users = users;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedDemoAccount();

        List<Product> legacy = products.findByImageUrlIn(LEGACY_IMAGE_URLS).stream()
                .filter(Product::isActive)
                .toList();
        if (legacy.isEmpty() && products.count() > 0) {
            return;
        }

        seedSportsCatalogue();
        legacy.forEach(product -> product.setActive(false));
    }

    private void seedSportsCatalogue() {
        Category tops = category("Áo thể thao", "shirt-outline");
        Category bottoms = category("Quần thể thao", "layers-outline");
        Category shoes = category("Giày thể thao", "footsteps-outline");
        Category training = category("Dụng cụ tập", "barbell-outline");
        Category accessories = category("Phụ kiện thể thao", "bag-handle-outline");

        List<Product> seeds = List.of(
                p("Áo chạy bộ nam Pace", "Vải thoáng, nhanh khô",
                        "Áo chạy tay ngắn màu than, chất vải nhẹ thoát ẩm. Đường may phẳng ở vai giúp giảm cọ xát khi chạy đường dài.",
                        329000, 42, tops, "BÁN CHẠY", 4.9, "ao-chay-pace"),
                p("Giày chạy bộ nam Velocity", "Đệm êm, thân lưới",
                        "Giày chạy màu xanh chanh với thân lưới thoáng khí và đế giữa bằng bọt đàn hồi. Đế ngoài cao su có rãnh bám cho đường nhựa.",
                        1290000, 26, shoes, "MỚI", 4.8, "giay-chay-velocity"),
                p("Quần short chạy bộ nam Sprint", "Cạp co giãn, túi khóa kéo",
                        "Quần short đen bằng vải nhẹ co giãn, có dây rút ở cạp. Túi khóa kéo giữ chìa khóa và thẻ trong lúc chạy.",
                        389000, 55, bottoms, null, 4.7, "quan-short-sprint"),
                p("Áo ba lỗ tập gym nam Core", "Khoét nách rộng, nhẹ",
                        "Áo ba lỗ xanh sage với lỗ tay rộng cho bài tập vai và lưng. Vải mềm, thoáng và nhanh khô sau buổi tập.",
                        269000, 48, tops, "GIẢM GIÁ", 4.6, "ao-tap-core"),
                p("Giày tập gym nam Stable", "Đế phẳng, giữ gót chắc",
                        "Giày tập màu kem phối đen, đế phẳng có rãnh bám và gót chắc, phù hợp cho các bài sức mạnh trong phòng gym.",
                        1090000, 23, shoes, null, 4.7, "giay-tap-stable"),
                p("Áo nén dài tay nam Flex", "Co giãn bốn chiều",
                        "Áo dài tay ôm người màu ô liu, may phẳng để hạn chế cọ xát. Mặc riêng khi khởi động hoặc dùng làm lớp trong.",
                        449000, 34, tops, "MỚI", 4.8, "ao-nen-flex"),
                p("Quần jogger tập luyện nam Motion", "Ống thuôn, bo cổ chân",
                        "Quần jogger màu than với đầu gối linh hoạt, túi hai bên và dây rút ở cạp. Phù hợp cho khởi động và di chuyển sau buổi tập.",
                        549000, 31, bottoms, null, 4.7, "quan-jogger-motion"),
                p("Giày đá bóng nam Turf", "Đinh TF cho sân cỏ nhân tạo",
                        "Giày xanh lam phối đen, bề mặt có vân hỗ trợ kiểm soát bóng. Đế đinh cao su thấp phù hợp sân cỏ nhân tạo mặt ngắn.",
                        890000, 20, shoes, null, 4.5, "giay-da-bong-turf"),
                p("Găng tay tập gym Grip", "Đệm lòng bàn tay, cổ dán",
                        "Một đôi găng hở ngón với đệm ở lòng bàn tay và quai dán điều chỉnh ở cổ. Mặt lưng vải lưới thoáng khí.",
                        219000, 60, training, null, 4.6, "gang-tay-grip"),
                p("Bộ dây kháng lực 3 mức", "Ba mức từ nhẹ đến nặng",
                        "Bộ ba dây vòng tập kháng lực với các mức khác nhau. Dùng cho khởi động hông, các bài chân hoặc tập tại nhà.",
                        249000, 62, training, "BÁN CHẠY", 4.8, "day-khang-luc"),
                p("Bình lắc thể thao 600 ml", "Nắp bật, dễ mang theo",
                        "Bình lắc màu ô liu có vạch dung tích và nắp bật. Miệng rộng giúp thêm bột hoặc vệ sinh sau khi dùng.",
                        169000, 75, accessories, null, 4.5, "binh-lac"),
                p("Túi tập Training 25 L", "Ngăn giày riêng, có dây đeo",
                        "Túi trống màu than dung tích 25 lít, có ngăn riêng cho giày và ngăn khóa kéo để đựng đồ cá nhân.",
                        459000, 32, accessories, null, 4.8, "tui-tap-training"),
                p("Mũ chạy bộ Pace", "Vải nhẹ, có lỗ thoáng",
                        "Mũ chạy xanh ô liu có lỗ thoáng hai bên, lưỡi trai cong và đai chỉnh vòng đầu phía sau.",
                        199000, 38, accessories, null, 4.6, "mu-chay-pace"),
                p("Tất thể thao cổ cao", "Đệm gót và mũi chân",
                        "Một đôi tất trắng cổ cao, có vùng đệm ở gót và mũi chân. Dải co giãn giúp tất ôm chân trong lúc vận động.",
                        89000, 90, accessories, null, 4.5, "tat-the-thao"));

        Set<String> existingImages = products.findByImageUrlIn(seeds.stream().map(Product::getImageUrl).toList())
                .stream().map(Product::getImageUrl).collect(Collectors.toSet());
        List<Product> missing = seeds.stream().filter(p -> !existingImages.contains(p.getImageUrl())).toList();
        products.saveAll(missing);
        log.info("Seeded {} sporting goods", missing.size());
    }

    private Category category(String name, String icon) {
        return categories.findByName(name).orElseGet(() -> categories.save(new Category(name, icon)));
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
                      Category category, String badge, double rating, String imageName) {
        Product product = new Product();
        product.setName(name);
        product.setSubtitle(subtitle);
        product.setDescription(desc);
        product.setPrice(BigDecimal.valueOf(price));
        product.setStock(stock);
        product.setCategory(category);
        product.setBadge(badge);
        product.setRating(BigDecimal.valueOf(rating));
        product.setImageUrl(CATALOG_IMAGE_ROOT + imageName + ".jpg");
        product.setActive(true);
        return product;
    }
}
