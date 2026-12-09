package tut.kafka.springboot.booking.request.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    @Value("${app.cors.allowed-origins}")
    private String[] allowedOrigins;

    // This method is commented out because we are using @CrossOrigin annotation in the controller instead
    /*@Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/**") // Apply to all endpoints
                .allowedOrigins(allowedOrigins)
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }*/
}

/*
*
Tip: Using Environment Variables

You can override the property at runtime (such as in Docker or production servers) without changing your code by passing an environment variable:
bash
APP_CORS_ALLOWED_ORIGINS=https://your-production-frontend.com java -jar app.jar
Use code with caution.
Spring Boot automatically maps APP_CORS_ALLOWED_ORIGINS to app.cors.allowed-origins.
*/