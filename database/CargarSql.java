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
        if ((url == null || url.isBlank()) && System.console() != null) {
            // Se escribe sin mostrarse en pantalla ni quedar en el historial.
            char[] typed = System.console().readPassword("Pega DATABASE_PUBLIC_URL de Railway (no se ve al pegar) y Enter: ");
            url = typed == null ? null : new String(typed).trim();
        }
        if (url == null || url.isBlank()) {
            System.err.println("Falta la conexion: defini DATABASE_URL o pegala cuando se pide.");
            System.exit(1);
        }
        if (url.contains(".railway.internal")) {
            System.err.println("Esa es la direccion interna de Railway (solo funciona dentro de Railway)."
                    + " Usa DATABASE_PUBLIC_URL, la que termina en .proxy.rlwy.net:<puerto>/railway.");
            System.exit(1);
        }

        if (!url.matches("^postgres(ql)?://[^:@/]+:[^@]+@.+")) {
            System.err.println("Eso no es la URL completa. Copia DATABASE_PUBLIC_URL desde Postgres -> Variables"
                    + " (empieza con postgresql://postgres:... y termina en .proxy.rlwy.net:<puerto>/railway).");
            System.exit(1);
        }
        // Si se pegó más de una vez, quedarse con la primera.
        int repeated = url.indexOf("postgres", url.indexOf("@"));
        int next = url.indexOf("://", repeated);
        if (repeated > 0 && next > repeated && next - repeated <= "postgresql".length()) {
            url = url.substring(0, repeated);
        }
        URI uri;
        try {
            uri = URI.create(url.replaceFirst("^postgres(ql)?://", "http://"));
        } catch (IllegalArgumentException e) {
            // No se muestra la URL: tiene la contraseña.
            System.err.println("La URL pegada no es valida. Pegala una sola vez (un clic derecho) y Enter.");
            System.exit(1);
            return;
        }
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
