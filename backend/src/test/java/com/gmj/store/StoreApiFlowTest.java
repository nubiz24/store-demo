package com.gmj.store;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.gmj.store.config.DataSeeder;
import com.gmj.store.entity.Category;
import com.gmj.store.entity.Product;
import com.gmj.store.repository.CategoryRepository;
import com.gmj.store.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.forwardedUrl;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Happy-path coverage of the customer flow: register/login -> browse -> cart. */
@SpringBootTest(properties = {
        "gmj.admin.email=admin@shopgmj.com",
        "gmj.admin.password=admin-test-password"
})
@AutoConfigureMockMvc
class StoreApiFlowTest {

    private static final ObjectMapper JSON = new ObjectMapper();

    @Autowired
    private MockMvc mvc;

    @Autowired
    private DataSeeder seeder;

    @Autowired
    private CategoryRepository categories;

    @Autowired
    private ProductRepository products;

    @Test
    @Transactional
    void adminSessionCanUpdateTheCatalogAndCustomerTokensCannot() throws Exception {
        mvc.perform(get("/admin/"))
                .andExpect(status().isOk())
                .andExpect(forwardedUrl("/admin/index.html"));
        mvc.perform(get("/api/admin/catalog"))
                .andExpect(status().isUnauthorized());
        MvcResult customer = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"demo@shopgmj.com","password":"123456"}
                                """))
                .andExpect(status().isOk()).andReturn();
        String token = JSON.readTree(customer.getResponse().getContentAsString()).path("token").asText();
        mvc.perform(get("/api/admin/catalog").header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
        mvc.perform(post("/api/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@shopgmj.com","password":"sai-mat-khau"}
                                """))
                .andExpect(status().isUnauthorized());

        MvcResult result = mvc.perform(post("/api/admin/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"admin@shopgmj.com","password":"admin-test-password"}
                                """))
                .andExpect(status().isNoContent()).andReturn();
        MockHttpSession session = (MockHttpSession) result.getRequest().getSession(false);
        MvcResult catalog = mvc.perform(get("/api/admin/catalog").session(session))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.products.length()").value(14)).andReturn();
        long id = JSON.readTree(catalog.getResponse().getContentAsString()).path("products").path(0).path("id").asLong();

        mvc.perform(patch("/api/admin/products/" + id).session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"price":259000,"stock":-1,"active":true}
                                """))
                .andExpect(status().isBadRequest());
        mvc.perform(patch("/api/admin/products/" + id).session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"price":259000,"stock":8,"active":true}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stock").value(8));
        mvc.perform(get("/api/products/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(259000))
                .andExpect(jsonPath("$.stock").value(8));
        mvc.perform(patch("/api/admin/products/" + id).session(session)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"price":259000,"stock":8,"active":false}
                                """))
                .andExpect(status().isOk());
        mvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(13));
        mvc.perform(delete("/api/admin/session").session(session))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/admin/catalog"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void browseProductsAndManageCart() throws Exception {
        MvcResult listRes = mvc.perform(get("/api/products").param("size", "5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items.length()").value(5))
                .andExpect(jsonPath("$.totalElements").value(14))
                .andReturn();

        JsonNode first = JSON.readTree(listRes.getResponse().getContentAsString())
                .path("items").path(0);
        long productId = first.path("id").asLong();
        int stock = first.path("stock").asInt();

        mvc.perform(get("/api/products/" + productId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Áo chạy bộ nam Pace"));

        mvc.perform(get(first.path("imageUrl").asText()))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.IMAGE_JPEG));

        mvc.perform(get("/api/products").param("q", "chạy bộ")
                        .param("categoryId", first.path("category").path("id").asText()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1));

        mvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(5));

        mvc.perform(get("/api/products/999999"))
                .andExpect(status().isNotFound());
    }

    @Test
    @Transactional
    void retiresLegacySampleWithoutDeletingCartItemsOrCustomProducts() throws Exception {
        Category legacyCategory = categories.save(new Category("Điện thoại", "smartphone"));
        Product legacy = new Product();
        legacy.setName("iPhone 15 Pro Max 256GB");
        legacy.setPrice(BigDecimal.valueOf(34990000));
        legacy.setStock(25);
        legacy.setCategory(legacyCategory);
        legacy.setImageUrl("https://picsum.photos/seed/iphone-15-pro/640/640");
        products.save(legacy);

        Category customCategory = categories.save(new Category("Hàng ký gửi", "pricetag-outline"));
        Product custom = new Product();
        custom.setName("Mặt hàng riêng");
        custom.setPrice(BigDecimal.valueOf(150000));
        custom.setStock(2);
        custom.setCategory(customCategory);
        products.save(custom);

        MvcResult login = mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"demo@shopgmj.com","password":"123456"}
                                """))
                .andExpect(status().isOk())
                .andReturn();
        String auth = "Bearer " + JSON.readTree(login.getResponse().getContentAsString()).path("token").asText();
        mvc.perform(post("/api/cart/items")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":" + legacy.getId() + ",\"quantity\":1}"))
                .andExpect(status().isCreated());

        seeder.run();
        seeder.run();

        assertThat(products.count()).isEqualTo(16);
        assertThat(legacy.isActive()).isFalse();
        assertThat(custom.isActive()).isTrue();
        mvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(6));
        mvc.perform(get("/api/products").param("q", "iPhone"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(0));
        mvc.perform(get("/api/cart").header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].productId").value(legacy.getId()))
                .andExpect(jsonPath("$.items[0].stock").value(0));
    }

    @Test
    void registerLoginAndCartJourney() throws Exception {
        String email = "khach." + System.currentTimeMillis() + "@gmj.dev";

        MvcResult reg = mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Khách Mới","email":"%s","password":"123456"}
                                """.formatted(email)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andReturn();

        JsonNode regBody = JSON.readTree(reg.getResponse().getContentAsString());
        String token = regBody.path("token").asText();

        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"123456"}
                                """.formatted(email)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.user.email").value(email));

        mvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"email":"%s","password":"sai-mat-khau"}
                                """.formatted(email)))
                .andExpect(status().isUnauthorized());

        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Khách Mới","email":"%s","password":"123456"}
                                """.formatted(email)))
                .andExpect(status().isConflict());

        mvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"fullName\":\"\",\"email\":\"not-an-email\",\"password\":\"1\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.password").isNotEmpty());

        // Giỏ hàng cần đăng nhập
        mvc.perform(get("/api/cart"))
                .andExpect(status().isUnauthorized());

        long productId = JSON.readTree(mvc.perform(get("/api/products").param("size", "1"))
                        .andReturn().getResponse().getContentAsString())
                .path("items").path(0).path("id").asLong();

        MvcResult add = mvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":" + productId + ",\"quantity\":2}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.itemCount").value(1))
                .andReturn();

        JsonNode cart = JSON.readTree(add.getResponse().getContentAsString());
        long itemId = cart.path("items").path(0).path("id").asLong();
        assertThat(cart.path("totalAmount").asLong()).isGreaterThan(0);

        // Thêm lại cùng SP => cộng dồn số lượng
        mvc.perform(post("/api/cart/items")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"productId\":" + productId + ",\"quantity\":1}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.items[0].quantity").value(3));

        mvc.perform(put("/api/cart/items/" + itemId)
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"quantity\":5}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.items[0].quantity").value(5));

        mvc.perform(delete("/api/cart/items/" + itemId)
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.itemCount").value(0))
                .andExpect(jsonPath("$.totalAmount").value(0));

        mvc.perform(get("/api/auth/me").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email").value(email));
    }
}
