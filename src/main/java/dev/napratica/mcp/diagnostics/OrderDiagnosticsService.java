package dev.napratica.mcp.diagnostics;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;

@Service
public class OrderDiagnosticsService {

    private final Map<String, OrderSnapshot> orders = Map.of(
        "ORD-2026-001", new OrderSnapshot(
            "ORD-2026-001", "tenant-a", "PAYMENT_TIMEOUT",
            new BigDecimal("349.90"), "GATEWAY_504_RETRY_PENDING", Instant.parse("2026-12-16T02:10:00Z")
        ),
        "ORD-2026-002", new OrderSnapshot(
            "ORD-2026-002", "tenant-a", "PAID",
            new BigDecimal("129.00"), null, Instant.parse("2026-12-16T02:15:00Z")
        )
    );

    public Optional<OrderSnapshot> findByTenantAndId(String tenantId, String orderId) {
        OrderSnapshot snap = orders.get(orderId);
        if (snap == null || !snap.tenantId().equals(tenantId)) {
            return Optional.empty();
        }
        return Optional.of(snap);
    }

    public Map<String, Object> dbHealth() {
        return Map.of("status", "UP", "poolActive", 4, "poolMax", 20, "latencyMs", 6);
    }
}
