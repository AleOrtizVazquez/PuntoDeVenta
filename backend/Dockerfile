FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
# Las pruebas usan Testcontainers y corren en CI, no dentro de la imagen.
RUN mvn -q -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN adduser -S renata
USER renata
COPY --from=build /app/target/renata-pos.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
