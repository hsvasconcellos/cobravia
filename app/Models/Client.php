<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUlids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Client extends Model
{
    use HasUlids;

    protected $fillable = ['id', 'name', 'email', 'phone', 'document', 'notes', 'created_at', 'updated_at'];

    public function charges(): HasMany { return $this->hasMany(Charge::class); }
}
