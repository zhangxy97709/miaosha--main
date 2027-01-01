import com.sun.net.httpserver.HttpServer;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;

// 独立教学桩：只模拟项目的节目详情响应，不连接数据库，不创建订单。
public class MockTradeServer {
    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 18086), 0);
        server.createContext("/program/detail/v2", exchange -> {
            if (!"POST".equals(exchange.getRequestMethod())) {
                exchange.sendResponseHeaders(405, -1);
                exchange.close();
                return;
            }
            String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            boolean found = body.matches("(?s).*\\\"id\\\"\\s*:\\s*\\\"?1001\\\"?.*");
            String json = found
                ? "{\"code\":0,\"message\":\"OK\",\"data\":{\"id\":\"1001\",\"title\":\"演示演出\"}}"
                : "{\"code\":-1,\"message\":\"节目不存在\",\"data\":null}";
            byte[] result = json.getBytes(StandardCharsets.UTF_8);
            exchange.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
            exchange.sendResponseHeaders(200, result.length);
            exchange.getResponseBody().write(result);
            exchange.close();
        });
        server.start();
        System.out.println("Mock trade server: http://127.0.0.1:18086");
    }
}
