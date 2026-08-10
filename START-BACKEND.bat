@echo off
cd /d "%~dp0backend"
set "JAVA_HOME=C:\Users\HP\AppData\Local\Programs\Eclipse Adoptium\jdk-21.0.9.10-hotspot"
set "PATH=%JAVA_HOME%\bin;%PATH%"
echo Spring Boot + Java 21
echo Profile: h2 (embedded DB, no PostgreSQL required)
echo.
mvn spring-boot:run -Dspring-boot.run.profiles=h2
pause
