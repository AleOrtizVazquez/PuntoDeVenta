FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q -B dependency:go-offline
COPY src ./src
# Las pruebas usan Testcontainers y corren en CI, no dentro de la imagen.
RUN mvn -q -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN adduser -S renata && chown renata /app
USER renata
COPY --from=build /app/target/renata-pos.jar /tmp/renata-pos.jar
RUN java -Djarmode=tools -jar /tmp/renata-pos.jar extract --destination .
# Arranque de ensayo, sin base de datos, para guardar las clases ya cargadas (CDS) y encender más rápido.
RUN POSTGRES_PASSWORD=ensayo JWT_SECRET=solo-para-el-ensayo-de-construccion \
    java -XX:ArchiveClassesAtExit=clases.jsa -XX:+UseSerialGC \
      -Dspring.context.exit=onRefresh \
      -Dspring.liquibase.enabled=false \
      -Dspring.jpa.hibernate.ddl-auto=none \
      -Dspring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect \
      -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
      -jar renata-pos.jar
EXPOSE 8080
ENTRYPOINT ["java", "-XX:SharedArchiveFile=clases.jsa", "-jar", "renata-pos.jar"]
