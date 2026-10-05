# --- Etape 1 : build avec Maven (image jetable, pas dans l'image finale) ---
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
# Telecharge les dependances separement pour profiter du cache Docker
RUN mvn -q -B dependency:go-offline
COPY src ./src
RUN mvn -q -B clean package -DskipTests

# --- Etape 2 : image finale, minimale (juste le JRE + le jar) ---
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Ne jamais rouler l'app en root dans le conteneur
RUN addgroup -S spring && adduser -S spring -G spring
USER spring

COPY --from=build /app/target/*.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
