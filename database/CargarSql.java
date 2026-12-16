import java.net.URI;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.Statement;

/**
 * Corre un script .sql sobre una base PostgreSQL (por ejemplo, catalogo_postgres.sql en Railway).
 *
 * La conexión se lee de la variable de entorno DATABASE_URL, con el formato que da Railway:
 *   postgresql://usuario:contraseña@host:puerto/base
 * Así la contraseña no queda escrita en ningún archivo ni en el historial del comando.
 *
 * Uso (PowerShell, desde la raíz del repo; el .jar lo descarga Maven al compilar el backend):
 *   $env:DATABASE_URL = "<DATABASE_PUBLIC_URL de Railway>"
 *   java -cp "$env:USERPROFILE\.m2\repository\org\postgresql\postgresql\<versión>\postgresql-<versión>.jar" database/CargarSql.java database/catalogo_postgres.sql
 */
public class CargarSql {
    public static void main(String[] args) throws Exception {
        if (args.length != 1) {
            System.err.println("Uso: java -cp <postgresql.jar> database/CargarSql.java <archivo.sql>");
            System.exit(1);
        }
        String url = System.getenv("DATABASE_URL");
        if (url == null || url.isBlank()) {
            System.err.println("Falta la variable de entorno DATABASE_URL.");
            System.exit(1);
        }

        URI uri = URI.create(url.replaceFirst("^postgres(ql)?://", "http://"));
        String[] credentials = uri.getRawUserInfo().split(":", 2);
        String user = java.net.URLDecoder.decode(credentials[0], java.nio.charset.StandardCharsets.UTF_8);
        String password = java.net.URLDecoder.decode(credentials[1], java.nio.charset.StandardCharsets.UTF_8);
        int port = uri.getPort() == -1 ? 5432 : uri.getPort();
        String jdbc = "jdbc:postgresql://" + uri.getHost() + ":" + port + uri.getPath();

        String sql = Files.readString(Path.of(args[0]));
        try (Connection connection = DriverManager.getConnection(jdbc, user, password);
             Statement statement = connection.createStatement()) {
            statement.execute(sql);
        }
        System.out.println("Listo: " + args[0] + " se ejecutó en " + uri.getHost() + uri.getPath());
    }
}
