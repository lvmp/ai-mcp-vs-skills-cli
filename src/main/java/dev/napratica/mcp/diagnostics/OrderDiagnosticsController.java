package dev.napratica.mcp.diagnostics;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/diagnostics")
public class OrderDiagnosticsController {

    private final OrderDiagnosticsService service;

    public OrderDiagnosticsController(OrderDiagnosticsService service) {
        this.service = service;
    }

    @GetMapping("/orders/{orderId}")
    public ResponseEntity<OrderSnapshot> inspectOrder(
        @RequestHeader("X-Tenant-Id") String tenantId,
        @PathVariable String orderId
    ) {
        return service.findByTenantAndId(tenantId, orderId)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @GetMapping("/health/db")
    public ResponseEntity<Map<String, Object>> dbHealth() {
        return ResponseEntity.ok(service.dbHealth());
    }
}
