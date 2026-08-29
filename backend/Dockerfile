# EDVEXA backend — Java 21 Spring Boot (Render / Railway / Fly.io)
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -DskipTests -q package

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
USER app
COPY --from=build /app/target/education-service-*.jar app.jar
EXPOSE 8080
ENV SPRING_PROFILES_ACTIVE=prod
ENV JAVA_TOOL_OPTIONS="-XX:TieredStopAtLevel=1 -Xmx512m"
CMD ["java", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
