<?php

namespace App\Http\Controllers;

use OpenApi\Attributes as OA;

#[OA\Info(
    title: 'Laravel CMS API',
    version: '1.0.0',
    description: 'Content Management System API with users, roles, privileges, dynamic menus and pages. Authentication via Laravel Sanctum.'
)]
#[OA\Server(
    url: '/api/v1',
    description: 'API v1'
)]
#[OA\SecurityScheme(
    securityScheme: 'sanctum',
    type: 'http',
    description: 'Enter token in format (Bearer <token> )',
    scheme: 'bearer',
    bearerFormat: 'JWT'
)]
abstract class Controller
{
}
