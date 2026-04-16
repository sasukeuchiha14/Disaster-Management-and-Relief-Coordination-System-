package com.disaster;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class DisasterManagementApplication {

    public static void main(String[] args) {
        SpringApplication.run(DisasterManagementApplication.class, args);
        System.out.println("Node.js API has been replaced by Spring Boot Java API listening at http://localhost:8080/api");
    }

}