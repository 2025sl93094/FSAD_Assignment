package com.asquare.statiox;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@SpringBootApplication
@EnableAsync
public class StatioxApplication {

	public static void main(String[] args) {
		SpringApplication.run(StatioxApplication.class, args);
	}

}
