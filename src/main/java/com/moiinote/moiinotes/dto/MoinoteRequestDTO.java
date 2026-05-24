package com.moiinote.moiinotes.dto;

import java.math.BigDecimal; 

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;


public record MoinoteRequestDTO (

    @NotBlank(message =  "Name cannot be blank")
    String name,

    @Positive(message = "Amount cannot be empty")
    BigDecimal amount,

    String village,

    String description,

    String gold

){}

