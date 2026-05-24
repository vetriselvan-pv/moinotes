package com.moiinote.moiinotes.dto.response;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record MoinoteResponseDTO (
    Long id ,
    String name,
    String description,
    BigDecimal amount,
    String village,
    String gold,
    LocalDateTime createdOn,
    LocalDateTime updatedOn,
    String createdBy,
    String updatedBy
){}
