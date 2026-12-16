package dev.napratica.mcp.diagnostics;

import java.math.BigDecimal;
import java.time.Instant;

public record OrderSnapshot(
    String orderId,
    String tenantId,
    String status,
    BigDecimal amount,
    String gatewayError,
    Instant updatedAt
) {}
