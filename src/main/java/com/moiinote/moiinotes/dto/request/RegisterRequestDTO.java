package com.moiinote.moiinotes.dto.request;

import jakarta.validation.constraints.NotBlank;

public record RegisterRequestDTO  (

    @NotBlank
    String username,

    @NotBlank
    String password
){}
