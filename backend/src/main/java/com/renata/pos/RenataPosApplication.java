package com.renata.pos;

import com.renata.pos.config.RenataProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(RenataProperties.class)
public class RenataPosApplication {

    public static void main(String[] args) {
        SpringApplication.run(RenataPosApplication.class, args);
    }
}
