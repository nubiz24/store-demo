package com.gmj.store.config;

import com.gmj.store.web.AdminSession;
import com.gmj.store.web.JwtAuthInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/** Registers the JWT guard for cart routes and opens CORS for the Expo client. */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final JwtAuthInterceptor authInterceptor;
    private final AdminSession adminSession;
    private final AppProperties props;

    public WebConfig(JwtAuthInterceptor authInterceptor, AdminSession adminSession, AppProperties props) {
        this.authInterceptor = authInterceptor;
        this.adminSession = adminSession;
        this.props = props;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(authInterceptor)
                .addPathPatterns("/api/cart/**");
        registry.addInterceptor(adminSession)
                .addPathPatterns("/api/admin/**")
                .excludePathPatterns("/api/admin/login");
    }

    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addRedirectViewController("/admin", "/admin/");
        registry.addViewController("/admin/").setViewName("forward:/admin/index.html");
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**")
                .allowedOriginPatterns(props.getCors().getAllowedOrigins().split(","))
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .maxAge(3600);
    }
}
