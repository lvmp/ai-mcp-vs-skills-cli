package dev.napratica.mcp.diagnostics;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OrderDiagnosticsController.class)
@Import(OrderDiagnosticsService.class)
class OrderDiagnosticsControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void shouldReturnOrderDiagnosticsForAuthorizedTenant() throws Exception {
        mockMvc.perform(get("/api/diagnostics/orders/ORD-2026-001")
                .header("X-Tenant-Id", "tenant-a"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("PAYMENT_TIMEOUT"))
            .andExpect(jsonPath("$.gatewayError").value("GATEWAY_504_RETRY_PENDING"));
    }

    @Test
    void shouldReturnNotFoundForCrossTenantLookup() throws Exception {
        mockMvc.perform(get("/api/diagnostics/orders/ORD-2026-001")
                .header("X-Tenant-Id", "tenant-b"))
            .andExpect(status().isNotFound());
    }
}
