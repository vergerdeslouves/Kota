<?php
/**
 * Plugin Name: Kota – relais notifications
 * Description: Transmet les demandes de la tablette du Kota à ntfy (ntfy refuse les envois directs depuis l'appli).
 * Version: 1.1
 */
if (!defined('ABSPATH')) exit;

add_action('rest_api_init', function () {
  register_rest_route('kota/v1', '/notify', array(
    'methods'  => array('GET', 'POST'),
    'permission_callback' => '__return_true',
    'callback' => function ($req) {
      $canal = 'verger-louves-kota-7Hq2'; // seul canal autorisé
      if ($req->get_param('topic') !== $canal) return new WP_REST_Response('canal refusé', 403);
      $q = array();
      foreach (array('title', 'priority', 'tags') as $k) {
        $v = $req->get_param($k);
        if ($v !== null && $v !== '') $q[$k] = mb_substr((string) $v, 0, 200);
      }
      $url = 'https://ntfy.sh/' . $canal . ($q ? '?' . http_build_query($q) : '');
      $headers = array('Content-Type' => 'text/plain; charset=utf-8');
      // Bouton « On arrive » : renvoie l'identifiant de la demande sur le canal -retour
      $ack = preg_replace('/[^a-z0-9]/i', '', (string) $req->get_param('ack'));
      if ($ack !== '') {
        $label = trim(str_replace(array(',', ';', '"', "\n", "\r"), ' ', (string) $req->get_param('acklabel')));
        if ($label === '') $label = 'On arrive';
        $headers['Actions'] = 'http, ' . mb_substr($label, 0, 40) . ', https://ntfy.sh/' . $canal . '-retour, method=POST, body=' . substr($ack, 0, 16) . ', clear=true';
      }
      $r = wp_remote_post($url, array(
        'body'    => mb_substr((string) $req->get_param('message'), 0, 3000),
        'headers' => $headers,
        'timeout' => 10,
      ));
      $code = is_wp_error($r) ? 0 : wp_remote_retrieve_response_code($r);
      $res = new WP_REST_Response('ntfy ' . $code . (is_wp_error($r) ? ' ' . $r->get_error_message() : ''), 200);
      $res->header('Access-Control-Allow-Origin', '*');
      return $res;
    },
  ));
});
