# EDVEXA backend — Java 21 Spring Boot (Render / Railway / Fly.io)
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
ENV MAVEN_OPTS="-Xmx384m"
RUN mvn -Dmaven.test.skip=true -q package

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S app && adduser -S app -G app
USER app
COPY --from=build /app/target/education-service-0.1.0-SNAPSHOT.jar app.jar
EXPOSE 8080
ENV SPRING_PROFILES_ACTIVE=prod
ENV JAVA_TOOL_OPTIONS="-Djava.awt.headless=true -XX:TieredStopAtLevel=1 -Xms128m -Xmx256m -XX:MaxMetaspaceSize=96m -XX:+UseSerialGC -XX:MaxDirectMemorySize=32m -XX:ReservedCodeCacheSize=48m"
CMD ["java", "-Djava.security.egd=file:/dev/./urandom", "-jar", "app.jar"]
