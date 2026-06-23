//package com.example.agriculturalsystem;
//
//import org.springframework.boot.SpringApplication;
//import org.springframework.boot.autoconfigure.SpringBootApplication;
//
//@SpringBootApplication
//public class AgriculturalsystemApplication {
//
//    public static void main(String[] args) {
//        SpringApplication.run(AgriculturalsystemApplication.class, args);
//    }
//
//}


package com.example.agriculturalsystem;

import com.example.agriculturalsystem.utils.DataInitializer;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@SpringBootApplication
@EnableTransactionManagement
@EnableScheduling
public class AgriculturalSystemApplication {

    @Autowired
    private DataInitializer dataInitializer;

    public static void main(String[] args) {
        SpringApplication.run(AgriculturalSystemApplication.class, args);
    }

    @EventListener(ApplicationReadyEvent.class)
    public void initData() {
        dataInitializer.initTestData();
    }

}